import React, { useRef, useState } from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Button,
  Stack,
  TextField,
  MenuItem,
  Divider,
  FormControl,
  InputLabel,
  Select,
  Paper,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { AgregarElementoDialog, type ElementoCapturedData } from "../AgregarElementoDialog/AgregarElementoDialog";
import { useQueryClient } from "@tanstack/react-query";
import { CreateModulo, CreateRecurso } from "../../../../services/CursosService";
import { MODULOS_CURSOS } from "../../../../types/endpoints";
import { apiClient } from "../../../../services/ApiConfiguration/httpClient";
import type {
  LeccionesResponse,
  ModulosResponse,
  RecursosResponse,
} from "../../../../types/Cursos.interface";

const getTipoRecursoId = (tipo: ElementoCapturedData["tipoElemento"]): number => {
  switch (tipo) {
    case "actividad":
      return 1;
    case "evaluacion":
      return 2;
    case "contenido":
      return 3;
    case "foro":
      return 5;
    default:
      return 3;
  }
};

/** Normaliza un texto para comparar títulos sin importar mayúsculas ni espacios. */
const normalizeText = (value?: string) =>
  (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Firma de un recurso: sirve para detectar si ya existe en la lección y evitar
 * volver a crearlo cuando se reintenta el guardado tras un error.
 */
const resourceSignature = (titulo: string | undefined, idTipoRecurso: number) =>
  `${normalizeText(titulo)}|${idTipoRecurso}`;

/** Extrae un id numérico sin depender de cómo lo devuelva la API. */
const extractId = (...values: unknown[]): number | null => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
};

const getErrorMessage = (error: unknown): string => {
  const err = error as {
    response?: { data?: { message?: string; error?: string } };
    message?: string;
  };
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Ocurrió un error inesperado al guardar."
  );
};

export interface AgregarModuloDialogProps {
  open: boolean;
  onClose: () => void;
  idCurso?: number;
  onSave?: (data: {
    nombreModulo: string;
    ordenModulo: string;
    recursos?: ElementoCapturedData[];
  }) => void;
  onAddElementToModule?: (elementData?: ElementoCapturedData) => void;
}

export const AgregarModuloDialog: React.FC<AgregarModuloDialogProps> = ({
  open,
  onClose,
  idCurso,
  onSave,
  onAddElementToModule,
}) => {
  const queryClient = useQueryClient();
  const [nombreModulo, setNombreModulo] = useState<string>("");
  const [ordenModulo, setOrdenModulo] = useState<string>("Posición 1");
  const [recursos, setRecursos] = useState<ElementoCapturedData[]>([]);
  const [openElementoDialog, setOpenElementoDialog] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Progreso del guardado: permiten reintentar sin volver a crear lo ya guardado.
  const createdModuleIdRef = useRef<number | null>(null);
  const leccionIdRef = useRef<number | null>(null);
  const savedRecursosRef = useRef<WeakSet<ElementoCapturedData>>(new WeakSet());
  // Evita que dos clics rápidos en "Guardar" disparen dos peticiones.
  const submitLockRef = useRef<boolean>(false);

  const handleClose = () => {
    setNombreModulo("");
    setOrdenModulo("Posición 1");
    setRecursos([]);
    setOpenElementoDialog(false);
    setIsSubmitting(false);
    setSaveError(null);
    createdModuleIdRef.current = null;
    leccionIdRef.current = null;
    savedRecursosRef.current = new WeakSet();
    submitLockRef.current = false;
    onClose();
  };

  const handleOpenElemento = () => {
    if (onAddElementToModule) {
      onAddElementToModule();
    } else {
      setOpenElementoDialog(true);
    }
  };

  const handleElementSaved = (elementData: any) => {
    setRecursos((prev) => [...prev, elementData]);
    onAddElementToModule?.(elementData);
    setOpenElementoDialog(false);
  };

  const handleRemoveElement = (indexToRemove: number) => {
    if (isSubmitting) return;
    setRecursos((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleGuardar = async () => {
    const tituloModulo = nombreModulo.trim();
    if (!tituloModulo || submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSaveError(null);

    try {
      if (idCurso) {
        /**
         * 1. MÓDULO
         * Si ya se creó en un intento anterior (o la API lo creó pero la
         * respuesta falló), se reutiliza en lugar de crear otro.
         */
        const ensureModulo = async (): Promise<number> => {
          if (createdModuleIdRef.current) return createdModuleIdRef.current;

          let modulosExistentes: ModulosResponse[] = [];
          try {
            modulosExistentes =
              (await apiClient.get<ModulosResponse[]>(
                MODULOS_CURSOS.GET_MODULOS.path.replace(":id_curso", String(idCurso))
              )) ?? [];
          } catch (err) {
            console.warn("No se pudo consultar los módulos existentes del curso:", err);
          }

          // Deduplicación por título: evita duplicar el módulo cuando la API
          // respondió con error después de haberlo registrado.
          const moduloExistente = Array.isArray(modulosExistentes)
            ? modulosExistentes.find(
                (modulo) => normalizeText(modulo.titulo) === normalizeText(tituloModulo)
              )
            : undefined;

          let moduleId: number | null = extractId(moduloExistente?.id_modulo);

          if (!moduleId) {
            const response = await CreateModulo(idCurso, {
              id_modulo: 0,
              id_curso: idCurso,
              titulo: tituloModulo,
            });
            const raw = response as unknown as {
              id?: number | string;
              id_modulo?: number | string;
              data?: { id?: number | string; id_modulo?: number | string };
            };
            moduleId = extractId(raw?.id, raw?.id_modulo, raw?.data?.id, raw?.data?.id_modulo);
          }

          if (!moduleId) {
            throw new Error(
              "El módulo se envió, pero la API no devolvió su id. Reintenta guardar: se reutilizará el módulo ya creado."
            );
          }

          createdModuleIdRef.current = moduleId;
          return moduleId;
        };

        const createdModuleId = await ensureModulo();

        /**
         * 2. LECCIÓN
         * Se reutiliza la lección existente. Solo se crea una si la consulta
         * fue exitosa y el módulo realmente no tiene lecciones.
         */
        const ensureLeccion = async (moduleId: number): Promise<number | null> => {
          if (leccionIdRef.current) return leccionIdRef.current;

          const leccionesPath = MODULOS_CURSOS.GET_LISTAR_LECCIONES_MODULO.path.replace(
            ":id_modulo",
            String(moduleId)
          );

          let lecciones: LeccionesResponse[];
          try {
            lecciones = (await apiClient.get<LeccionesResponse[]>(leccionesPath)) ?? [];
          } catch {
            // Sin consulta no se puede saber si ya existe una lección: no se
            // crea otra para no duplicarla.
            throw new Error(
              "No se pudieron consultar las lecciones del módulo. Reintenta guardar: el módulo ya no se volverá a crear."
            );
          }

          const primeraLeccion = Array.isArray(lecciones)
            ? lecciones.find((leccion) => leccion && !leccion.eliminado) ?? lecciones[0]
            : undefined;

          let leccionId: number | null = extractId(primeraLeccion?.id_leccion);

          if (!leccionId) {
            try {
              const newLeccionRes = (await apiClient.post(leccionesPath, {
                titulo: tituloModulo,
                contenido_texto: "",
                orden: 1,
                duracion_minutos: 0,
              })) as unknown as {
                id?: number | string;
                id_leccion?: number | string;
                data?: { id?: number | string; id_leccion?: number | string };
              };
              leccionId = extractId(
                newLeccionRes?.id,
                newLeccionRes?.id_leccion,
                newLeccionRes?.data?.id,
                newLeccionRes?.data?.id_leccion
              );
            } catch (createErr) {
              console.warn("No se pudo crear la lección inicial para el módulo:", createErr);
            }
          }

          leccionIdRef.current = leccionId;
          return leccionId;
        };

        let targetLeccionId: number | null = null;
        try {
          targetLeccionId = await ensureLeccion(createdModuleId);
        } catch (leccionError) {
          // Si no hay elementos pendientes, el módulo se puede guardar igual.
          if (recursos.length > 0) throw leccionError;
          console.warn("No se pudo preparar la lección del módulo:", leccionError);
        }

        /**
         * 3. RECURSOS
         * Se omiten los que ya se guardaron en un intento anterior o que ya
         * existen en la lección con el mismo título y tipo.
         */
        if (recursos.length > 0) {
          if (!targetLeccionId) {
            throw new Error(
              "El módulo se guardó, pero no se pudo crear su lección inicial. Reintenta guardar para agregar los elementos sin duplicar el módulo."
            );
          }

          const recursosPath = MODULOS_CURSOS.GET_LISTAR_RECURSOS_MODULO.path.replace(
            ":id_leccion",
            String(targetLeccionId)
          );

          let recursosExistentes: RecursosResponse[] = [];
          try {
            recursosExistentes = (await apiClient.get<RecursosResponse[]>(recursosPath)) ?? [];
          } catch (err) {
            console.warn("No se pudieron consultar los recursos existentes de la lección:", err);
          }

          const firmasExistentes = new Set(
            (Array.isArray(recursosExistentes) ? recursosExistentes : [])
              .filter((recurso) => !recurso.eliminado)
              .map((recurso) => resourceSignature(recurso.titulo, recurso.id_tipo_recurso))
          );

          const fallidos: string[] = [];

          for (const recurso of recursos) {
            if (savedRecursosRef.current.has(recurso)) {
              setRecursos((prev) => prev.filter((r) => r !== recurso));
              continue;
            }

            const idTipoRecurso = getTipoRecursoId(recurso.tipoElemento);
            const titulo = recurso.nombre || "";

            // Ya existe en el servidor: no se duplica.
            if (firmasExistentes.has(resourceSignature(titulo, idTipoRecurso))) {
              savedRecursosRef.current.add(recurso);
              setRecursos((prev) => prev.filter((r) => r !== recurso));
              continue;
            }

            try {
              await CreateRecurso(createdModuleId, {
                id_recurso: 0,
                id_leccion: targetLeccionId,
                titulo,
                id_tipo_recurso: idTipoRecurso,
                package_uuid: "",
                descripcion_html: recurso.contenidoHtml || recurso.formData?.descripcion_html || "",
                url: "",
                tipo_material: "",
                tipo_examen: "",
                file: recurso.archivo || null,
              });

              savedRecursosRef.current.add(recurso);
              firmasExistentes.add(resourceSignature(titulo, idTipoRecurso));
              // Se remueve de la lista visual en cuanto se guarda exitosamente
              setRecursos((prev) => prev.filter((r) => r !== recurso));
            } catch (err) {
              console.error(`Error al guardar el elemento "${titulo}":`, err);
              fallidos.push(titulo);
            }
          }

          if (fallidos.length > 0) {
            throw new Error(
              `El módulo se guardó, pero fallaron ${fallidos.length} elemento(s): ${fallidos.join(
                ", "
              )}. Reintenta guardar; lo que ya se creó no se duplicará.`
            );
          }
        }
      }

      onSave?.({
        nombreModulo: tituloModulo,
        ordenModulo,
        recursos,
      });

      handleClose();
    } catch (error) {
      console.error("Error al guardar el módulo y sus elementos:", error);
      // El diálogo permanece abierto a propósito: al reintentar se continúa
      // desde el último punto guardado, sin crear módulos ni recursos de nuevo.
      setSaveError(getErrorMessage(error));
    } finally {
      if (idCurso) {
        // Refresca el listado incluso si el guardado quedó a medias.
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: [MODULOS_CURSOS.GET_MODULOS.key] }),
          queryClient.invalidateQueries({
            queryKey: [MODULOS_CURSOS.GET_LISTAR_RECURSOS_MODULO.key],
          }),
        ]).catch(() => undefined);
      }
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const posicionesDisponibles = Array.from(
    { length: 12 },
    (_, i) => `Posición ${i + 1}`
  );

  return (
    <Dialog
      open={open}
      onClose={(_event, reason) => {
        // No cerrar mientras se está guardando (clic fuera o tecla Escape).
        if (isSubmitting && (reason === "backdropClick" || reason === "escapeKeyDown")) return;
        handleClose();
      }}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: "20px",
            p: 0,
            overflow: "hidden",
            boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.15)",
          },
        },
      }}
    >
      {/* HEADER DEL DIÁLOGO */}
      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          borderBottom: "1px solid #E5E7EB",
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 800, color: "#111827", fontSize: "1.15rem", lineHeight: 1.2 }}
          >
            Agregar módulo
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "#6B7280", fontSize: "0.83rem", mt: 0.3 }}
          >
            Nuevo módulo para la materia
          </Typography>
        </Box>

        <IconButton
          onClick={handleClose}
          disabled={isSubmitting}
          size="small"
          sx={{ color: "#6B7280", p: 0.5, "&:hover": { backgroundColor: "#F3F4F6" } }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* CUERPO DEL DIÁLOGO */}
      <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.2 }}>
        {/* 1. Nombre del módulo * */}
        <TextField
          fullWidth
          size="small"
          label="Nombre del módulo *"
          placeholder="Ej. Módulo 11 — Ampliación"
          value={nombreModulo}
          onChange={(e) => setNombreModulo(e.target.value)}
          disabled={isSubmitting}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "10px",
              backgroundColor: "#FFFFFF",
              fontSize: "0.88rem",
            },
            "& .MuiInputLabel-root": { fontSize: "0.85rem" },
          }}
        />

        {/* 2. Orden del módulo * */}
        <FormControl fullWidth size="small">
          <InputLabel id="periodo-label">Orden del módulo *</InputLabel>
          <Select
            labelId="periodo-label"
            label="Orden del módulo *"
            value={ordenModulo}
            onChange={(e) => setOrdenModulo(e.target.value)}
            disabled={isSubmitting}
            sx={{ borderRadius: "10px", fontSize: "0.88rem" }}
          >
            {posicionesDisponibles.map((pos) => (
              <MenuItem key={pos} value={pos} sx={{ fontSize: "0.85rem" }}>
                {pos}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Divider sx={{ borderColor: "#E5E7EB", my: 0.5 }} />

        {/* 3. Botón Agregar elemento al módulo */}
        <Box>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            onClick={handleOpenElemento}
            disabled={isSubmitting}
            sx={{
              border: "1px dashed #D1D5DB",
              backgroundColor: "#F9FAFB",
              color: "#374151",
              borderRadius: "12px",
              py: 1.1,
              fontWeight: 600,
              textTransform: "none",
              fontSize: "0.85rem",
              "&:hover": {
                backgroundColor: "#F3F4F6",
                borderColor: "#9CA3AF",
              },
            }}
          >
            Agregar elemento al módulo
          </Button>

          <Typography
            variant="caption"
            sx={{
              color: "#6B7280",
              fontSize: "0.78rem",
              mt: 1,
              display: "block",
              lineHeight: 1.45,
            }}
          >
            Usa el mismo flujo de Contenido, Actividad, Foro o Evaluación disponible dentro de los módulos.
          </Typography>

          {/* LISTA DE ELEMENTOS AGREGADOS TEMPORALMENTE */}
          {recursos.length > 0 && (
            <Stack spacing={1} sx={{ mt: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#374151", fontSize: "0.75rem" }}>
                Elementos adjuntos ({recursos.length}):
              </Typography>
              {recursos.map((rec, index) => (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    p: 1.2,
                    px: 1.5,
                    borderRadius: "10px",
                    border: "1px solid #E5E7EB",
                    backgroundColor: "#FAFAFA",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ overflow: "hidden" }}>
                    <Chip
                      label={rec.tipoLabel || rec.tipoElemento}
                      size="small"
                      sx={{
                        height: "20px",
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        backgroundColor:
                          rec.tipoElemento === "contenido"
                            ? "#EEF2FF"
                            : rec.tipoElemento === "actividad"
                            ? "#F3E8FF"
                            : rec.tipoElemento === "foro"
                            ? "#E0F2FE"
                            : "#FEF3C7",
                        color:
                          rec.tipoElemento === "contenido"
                            ? "#2563EB"
                            : rec.tipoElemento === "actividad"
                            ? "#9333EA"
                            : rec.tipoElemento === "foro"
                            ? "#06B6D4"
                            : "#D97706",
                      }}
                    />
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{ fontWeight: 600, fontSize: "0.82rem", color: "#1F2937", maxWidth: 180 }}
                    >
                      {rec.nombre || "Sin título"}
                    </Typography>
                  </Stack>
                  {isSubmitting ? (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                      }}
                    >
                      <CircularProgress size={16} sx={{ color: "#6B7280" }} />
                    </Box>
                  ) : (
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveElement(index)}
                      sx={{ color: "#9CA3AF", "&:hover": { color: "#EF4444" } }}
                    >
                      <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Paper>
              ))}
            </Stack>
          )}
        </Box>

        {saveError && (
          <Alert
            severity="error"
            variant="outlined"
            onClose={() => setSaveError(null)}
            sx={{ borderRadius: "10px", fontSize: "0.8rem", alignItems: "center" }}
          >
            {saveError}
          </Alert>
        )}
      </Box>

      {/* FOOTER DEL DIÁLOGO */}
      <Box
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            onClick={handleClose}
            disabled={isSubmitting}
            sx={{
              flex: 1,
              backgroundColor: "#FFFFFF",
              color: "#374151",
              borderColor: "#E5E7EB",
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 700,
              py: 1.1,
              fontSize: "0.88rem",
              "&:hover": {
                backgroundColor: "#F9FAFB",
                borderColor: "#D1D5DB",
              },
            }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleGuardar}
            disabled={isSubmitting || !nombreModulo.trim()}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{
              flex: 1,
              backgroundColor: "#111827",
              color: "#FFFFFF",
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 700,
              py: 1.1,
              fontSize: "0.88rem",
              "&:hover": {
                backgroundColor: "#1F2937",
              },
            }}
          >
            {isSubmitting ? "Guardando..." : saveError ? "Reintentar guardado" : "Guardar módulo"}
          </Button>
        </Stack>
      </Box>

      {/* DIÁLOGO SECUNDARIO: AGREGAR ELEMENTO */}
      <AgregarElementoDialog
        open={openElementoDialog}
        onClose={() => setOpenElementoDialog(false)}
        onSave={handleElementSaved}
        isFromModulo={true}
      />
    </Dialog>
  );
};
