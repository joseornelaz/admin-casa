import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Box from "@mui/material/Box";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Switch from "@mui/material/Switch";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import MenuBookOutlined from "@mui/icons-material/MenuBookOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import RouteOutlinedIcon from "@mui/icons-material/RouteOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import type { CreateModuloPayload, Curso } from "../../../../types/Cursos.interface";
import {
  CreateModulo,
  DeleteModulo,
  GetCursoById,
  GetModulosByCursoId,
  UpdateCurso,
  UpdateModulo,
} from "../../../../services/CursosService";
import { CURSOS } from "../../../../types/endpoints";
import { useMainPaddingEffect } from "../../../../context/MainLayoutContext";

export interface ModuleItem {
  id: string;
  title: string;
}

type NivelCurso = "Básico" | "Intermedio" | "Avanzado";

const ANIOS_DISPONIBLES = ["2020", "2021", "2022", "2023", "2024", "2025", "2026"];
const NIVELES_DISPONIBLES: NivelCurso[] = ["Básico", "Intermedio", "Avanzado"];

const formatInitialPrice = (val?: string | number) => {
  if (val === undefined || val === null || val === "") return "";
  const str = String(val).replace(/[^0-9.]/g, "");
  const parts = str.split(".");
  if (parts[0]) {
    parts[0] = parseInt(parts[0], 10).toLocaleString("en-US");
  }
  return parts.join(".");
};

const EditarCurso: React.FC = () => {
  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);

  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const courseId = Number(id) || 0;

  const { data: cursoData, isLoading: isCursoLoading } = GetCursoById(courseId);
  const { data: modulosData, isLoading: isModulosLoading } = GetModulosByCursoId(
    courseId,
    { enabled: Boolean(courseId) }
  );

  // 1. Información general & Características del curso
  const [nombreCurso, setNombreCurso] = useState<string>("");
  const [periodo, setPeriodo] = useState<string>("Ene-Jun 2026");
  const [seriacion, setSeriacion] = useState<string>("Sin seriación");
  const [clasificacion, setClasificacion] = useState<string>("Administración");
  const [costo, setCosto] = useState<string>("");
  const [horas, setHoras] = useState<string>("");
  const [semanas, setSemanas] = useState<string>("8");
  const [nivel, setNivel] = useState<NivelCurso>("Básico");
  const [cursoObligatorio, setCursoObligatorio] = useState<boolean>(true);
  const [estado, setEstado] = useState<string>("Publicado");
  const [descripcion, setDescripcion] = useState<string>("");
  const [documentos, setDocumentos] = useState<Record<string, File | null>>({
    fichaTecnica: null,
    mapaCurricular: null,
    mapaDeCurso: null,
    rutaDeAprendizaje: null,
    documentosInformativos: null,
  });

  // 2. Ruta de Formación y orden
  const [rutasSeleccionadas, setRutasSeleccionadas] = useState<string[]>([
    "2025",
    "2026",
  ]);
  const [ordenPeriodo, setOrdenPeriodo] = useState<string>("Periodo 1");

  // 3. Ponderaciones
  const [contenidoVal, setContenidoVal] = useState<number | string>(20);
  const [contenidoExtra, setContenidoExtra] = useState<boolean>(false);

  const [actividadesVal, setActividadesVal] = useState<number | string>(20);
  const [actividadesExtra, setActividadesExtra] = useState<boolean>(false);

  const [forosVal, setForosVal] = useState<number | string>(20);
  const [forosExtra, setForosExtra] = useState<boolean>(false);

  const [evaluacionesVal, setEvaluacionesVal] = useState<number | string>(40);
  const [evaluacionesExtra, setEvaluacionesExtra] = useState<boolean>(false);

  const totalPonderacion =
    (Number(contenidoVal) || 0) +
    (Number(actividadesVal) || 0) +
    (Number(forosVal) || 0) +
    (Number(evaluacionesVal) || 0);

  // 4. Módulos
  const [modulos, setModulos] = useState<ModuleItem[]>([]);
  const [nuevoModuloNombre, setNuevoModuloNombre] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (!cursoData) return;

    const rawCurso = cursoData as Curso & Record<string, any>;
    setNombreCurso(rawCurso.titulo || "");
    setPeriodo(rawCurso.periodo || "Ene-Jun 2026");
    setSeriacion(rawCurso.seriacion || "Sin seriación");
    setClasificacion(rawCurso.clasificacion || rawCurso.nombre_modalidad || "Administración");
    setCosto(formatInitialPrice(rawCurso.precio));
    setHoras(
      rawCurso.horas !== undefined && rawCurso.horas !== null
        ? String(rawCurso.horas)
        : ""
    );
    setSemanas(
      rawCurso.semanas !== undefined && rawCurso.semanas !== null
        ? String(rawCurso.semanas)
        : "8"
    );
    if (
      rawCurso.nivel === "Básico" ||
      rawCurso.nivel === "Intermedio" ||
      rawCurso.nivel === "Avanzado"
    ) {
      setNivel(rawCurso.nivel);
    } else {
      setNivel("Básico");
    }
    setCursoObligatorio(
      rawCurso.curso_obligatorio !== undefined
        ? Boolean(rawCurso.curso_obligatorio)
        : true
    );
    setEstado(rawCurso.estado_curso || "Publicado");
    setOrdenPeriodo(rawCurso.ordenPeriodo || "Periodo 1");

    if (Array.isArray(rawCurso.rutasSeleccionadas)) {
      setRutasSeleccionadas(rawCurso.rutasSeleccionadas);
    } else {
      setRutasSeleccionadas(["2025", "2026"]);
    }

    const pond = rawCurso.ponderaciones;
    if (pond) {
      setContenidoVal(pond.contenido?.valor ?? 20);
      setContenidoExtra(Boolean(pond.contenido?.extra));
      setActividadesVal(pond.actividades?.valor ?? 20);
      setActividadesExtra(Boolean(pond.actividades?.extra));
      setForosVal(pond.foros?.valor ?? 20);
      setForosExtra(Boolean(pond.foros?.extra));
      setEvaluacionesVal(pond.evaluaciones?.valor ?? 40);
      setEvaluacionesExtra(Boolean(pond.evaluaciones?.extra));
    } else {
      setContenidoVal(20);
      setContenidoExtra(false);
      setActividadesVal(20);
      setActividadesExtra(false);
      setForosVal(20);
      setForosExtra(false);
      setEvaluacionesVal(40);
      setEvaluacionesExtra(false);
    }
  }, [cursoData]);

  useEffect(() => {
    if (modulosData) {
      setModulos(
        modulosData.map((m) => ({
          id: String(m.id_modulo),
          title: m.titulo,
        }))
      );
    }
  }, [modulosData]);

  const toggleRuta = (ano: string) => {
    setRutasSeleccionadas((prev) =>
      prev.includes(ano) ? prev.filter((item) => item !== ano) : [...prev, ano]
    );
  };

  const handleDecimalChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (val === "" || /^\d*\.?\d{0,2}$/.test(val)) {
        setter(val);
      }
    };

  const handlePrecioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;

    if (parts[0]) {
      parts[0] = parseInt(parts[0], 10).toLocaleString("en-US");
    }
    setCosto(parts.join("."));
  };

  const handleAgregarModulo = () => {
    if (!nuevoModuloNombre.trim()) return;
    setModulos((prev) => [
      ...prev,
      { id: Date.now().toString(), title: nuevoModuloNombre.trim() },
    ]);
    setNuevoModuloNombre("");
  };

  const handleEliminarModulo = (modId: string) => {
    setModulos((prev) => prev.filter((m) => m.id !== modId));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setModulos((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === modulos.length - 1) return;
    setModulos((prev) => {
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleGuardar = async () => {
    if (!courseId) return;

    try {
      setIsSaving(true);

      const cursoPayload: Partial<Curso> = {
        ...(cursoData || {}),
        titulo: nombreCurso,
        horas: horas ? parseFloat(horas) : 0,
        precio: costo.replace(/,/g, ""),
        estado_curso: estado,
        ...({
          periodo,
          seriacion,
          clasificacion,
          semanas: semanas ? Number(semanas) : 0,
          nivel,
          curso_obligatorio: cursoObligatorio,
          rutasSeleccionadas,
          ordenPeriodo,
          ponderaciones: {
            contenido: { valor: Number(contenidoVal) || 0, extra: contenidoExtra },
            actividades: { valor: Number(actividadesVal) || 0, extra: actividadesExtra },
            foros: { valor: Number(forosVal) || 0, extra: forosExtra },
            evaluaciones: { valor: Number(evaluacionesVal) || 0, extra: evaluacionesExtra },
          },
        } as Record<string, any>),
      };

      await UpdateCurso(courseId, cursoPayload);

      const modulosOriginales = modulosData || [];
      const idsOriginales = new Set(modulosOriginales.map((m) => String(m.id_modulo)));
      const idsActuales = new Set(modulos.map((m) => m.id));

      const modulosAEliminar = modulosOriginales.filter(
        (m) => !idsActuales.has(String(m.id_modulo))
      );

      const deletePromises = modulosAEliminar.map((m) => DeleteModulo(m.id_modulo));

      const modulosGuardarPromises = modulos.map((mod, index) => {
        const orden = index + 1;

        if (idsOriginales.has(mod.id)) {
          return UpdateModulo(Number(mod.id), {
            titulo: mod.title,
            orden,
            descripcion:
              modulosOriginales.find((m) => String(m.id_modulo) === mod.id)?.descripcion || "",
          });
        }

        const payload: CreateModuloPayload = {
          id_modulo: 0,
          id_curso: courseId,
          titulo: mod.title,
          orden,
        };
        return CreateModulo(courseId, payload);
      });

      await Promise.all([...deletePromises, ...modulosGuardarPromises]);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [CURSOS.GET_CURSOS.key] }),
        queryClient.invalidateQueries({ queryKey: [CURSOS.GET_CURSOS_BY_PLAN.key] }),
      ]);

      handleBack();
    } catch (error) {
      console.error("Error al guardar los cambios del curso:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const ponderacionesItems = [
    {
      label: "Contenido",
      val: contenidoVal,
      setVal: setContenidoVal,
      extra: contenidoExtra,
      setExtra: setContenidoExtra,
    },
    {
      label: "Actividades",
      val: actividadesVal,
      setVal: setActividadesVal,
      extra: actividadesExtra,
      setExtra: setActividadesExtra,
    },
    {
      label: "Foros",
      val: forosVal,
      setVal: setForosVal,
      extra: forosExtra,
      setExtra: setForosExtra,
    },
    {
      label: "Evaluaciones",
      val: evaluacionesVal,
      setVal: setEvaluacionesVal,
      extra: evaluacionesExtra,
      setExtra: setEvaluacionesExtra,
    },
  ];

  const horasNum = parseFloat(horas) || 0;
  const semanasNum = parseFloat(semanas) || 0;
  const horasPorSemana =
    horasNum > 0 && semanasNum > 0 ? (horasNum / semanasNum).toFixed(1) : "5";

  return (
    <Box sx={{ bgcolor: "#f8fafc", minHeight: "100%" }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: "#ffffff",
          color: "#0f172a",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Toolbar
          sx={{
            minHeight: 64,
            px: { xs: 2, sm: 3 },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <IconButton
              onClick={handleBack}
              aria-label="Volver"
              size="small"
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                border: "1px solid #e2e8f0",
                bgcolor: "#ffffff",
                color: "#475569",
                flexShrink: 0,
                "&:hover": {
                  bgcolor: "#f8fafc",
                  borderColor: "#cbd5e1",
                },
              }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>

            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: "#eff6ff",
                color: "#3b82f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <MenuBookOutlined fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                noWrap
                sx={{
                  fontWeight: 700,
                  color: "#0f172a",
                  lineHeight: 1.25,
                }}
              >
                Editar curso
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  color: "#64748b",
                  display: "block",
                  lineHeight: 1.25,
                }}
              >
                {nombreCurso || cursoData?.titulo || ""}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={isSaving}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.85rem",
                borderRadius: 2,
                px: 2,
                py: 0.75,
                color: "#475569",
                borderColor: "#e2e8f0",
                bgcolor: "#ffffff",
                "&:hover": {
                  bgcolor: "#f8fafc",
                  borderColor: "#cbd5e1",
                },
              }}
            >
              Cancelar
            </Button>

            <Button
              variant="contained"
              disableElevation
              onClick={handleGuardar}
              disabled={isSaving || isCursoLoading}
              startIcon={isSaving ? <CircularProgress size={15} color="inherit" /> : null}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.85rem",
                borderRadius: 2,
                px: 2.25,
                py: 0.75,
                bgcolor: "#111827",
                color: "#ffffff",
                "&:hover": {
                  bgcolor: "#1f2937",
                },
              }}
            >
              {isSaving ? "Guardando..." : "Guardar curso"}
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Contenido de las 4 cards */}
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ maxWidth: 1360, mx: "auto" }}>
          <Grid container spacing={3} alignItems="flex-start">
            {/* Columna Izquierda: Información general + Ruta de Formación y orden */}
            <Grid size={{ xs: 12, lg: 7 }}>
              <Stack spacing={3}>
                {/* Card 1: Información general */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                    Información general
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", display: "block", mt: 0.25 }}
                  >
                    Datos con los que el curso aparece en el catálogo y en el Campus Digital.
                  </Typography>

                  <Stack spacing={2} sx={{ mt: 2.5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Nombre del curso *"
                      placeholder="Ej. Fundamentos de Administración"
                      value={nombreCurso}
                      onChange={(e) => setNombreCurso(e.target.value)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          backgroundColor: "#ffffff",
                        },
                      }}
                    />

                    <FormControl fullWidth size="small">
                      <InputLabel id="periodo-label">Periodo al que corresponde *</InputLabel>
                      <Select
                        labelId="periodo-label"
                        label="Periodo al que corresponde *"
                        value={periodo}
                        onChange={(e) => setPeriodo(e.target.value)}
                        sx={{ borderRadius: "10px" }}
                      >
                        <MenuItem value="Selecciona un periodo">Selecciona un periodo</MenuItem>
                        <MenuItem value="Ene-Jun 2026">Ene-Jun 2026</MenuItem>
                        <MenuItem value="Jul-Dic 2026">Jul-Dic 2026</MenuItem>
                        <MenuItem value="Ene-Jun 2027">Ene-Jun 2027</MenuItem>
                      </Select>
                    </FormControl>

                    <FormControl fullWidth size="small">
                      <InputLabel id="seriacion-label">Seriación</InputLabel>
                      <Select
                        labelId="seriacion-label"
                        label="Seriación"
                        value={seriacion}
                        onChange={(e) => setSeriacion(e.target.value)}
                        sx={{ borderRadius: "10px" }}
                      >
                        <MenuItem value="Sin seriación" sx={{ fontSize: "0.85rem" }}>
                          Sin seriación
                        </MenuItem>
                        <MenuItem value="Seriación directa" sx={{ fontSize: "0.85rem" }}>
                          Seriación directa
                        </MenuItem>
                        <MenuItem value="Seriación por créditos" sx={{ fontSize: "0.85rem" }}>
                          Seriación por créditos
                        </MenuItem>
                      </Select>
                    </FormControl>

                    {/* Características del curso */}
                    <Box sx={{ pt: 0.5 }}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: "#334155", display: "block", mb: 1.25 }}
                      >
                        Características del curso
                      </Typography>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Clasificación *"
                          value={clasificacion}
                          onChange={(e) => setClasificacion(e.target.value)}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "10px",
                              backgroundColor: "#ffffff",
                            },
                          }}
                        />

                        <TextField
                          fullWidth
                          size="small"
                          label="Costo *"
                          placeholder="0.00"
                          value={costo}
                          onChange={handlePrecioChange}
                          slotProps={{
                            input: {
                              startAdornment: <InputAdornment position="start">$</InputAdornment>,
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748b" }}>
                                    MXN
                                  </Typography>
                                </InputAdornment>
                              ),
                            },
                            inputLabel: { shrink: true },
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "10px",
                              backgroundColor: "#ffffff",
                            },
                          }}
                        />
                      </Stack>
                    </Box>

                    {/* Duración del curso */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: "#334155", display: "block", mb: 1.25 }}
                      >
                        Duración del curso *
                      </Typography>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Ej. 40"
                          value={horas}
                          onChange={handleDecimalChange(setHoras)}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                                    horas
                                  </Typography>
                                </InputAdornment>
                              ),
                            },
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "10px",
                              backgroundColor: "#ffffff",
                            },
                          }}
                        />

                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Ej. 8"
                          value={semanas}
                          onChange={handleDecimalChange(setSemanas)}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                                    semanas
                                  </Typography>
                                </InputAdornment>
                              ),
                            },
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "10px",
                              backgroundColor: "#ffffff",
                            },
                          }}
                        />
                      </Stack>

                      <Typography
                        variant="caption"
                        sx={{ color: "#64748b", display: "block", mt: 0.75 }}
                      >
                        Aprox. {horasPorSemana} horas de estudio por semana.
                      </Typography>
                    </Box>

                    {/* Nivel */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: "#334155", display: "block", mb: 1 }}
                      >
                        Nivel *
                      </Typography>

                      <Box
                        sx={{
                          display: "inline-flex",
                          p: 0.5,
                          borderRadius: "10px",
                          bgcolor: "#f1f5f9",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        {NIVELES_DISPONIBLES.map((item) => {
                          const active = nivel === item;
                          return (
                            <Button
                              key={item}
                              size="small"
                              disableElevation
                              onClick={() => setNivel(item)}
                              sx={{
                                textTransform: "none",
                                fontSize: "0.8rem",
                                fontWeight: active ? 700 : 500,
                                px: 2,
                                py: 0.5,
                                borderRadius: "8px",
                                bgcolor: active ? "#ffffff" : "transparent",
                                color: active ? "#0f172a" : "#64748b",
                                boxShadow: active ? "0 1px 2px rgba(15, 23, 42, 0.06)" : "none",
                                "&:hover": {
                                  bgcolor: active ? "#ffffff" : "rgba(255,255,255,0.5)",
                                },
                              }}
                            >
                              {item}
                            </Button>
                          );
                        })}
                      </Box>
                    </Box>

                    {/* Curso obligatorio & Estado */}
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        bgcolor: "#f8fafc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a" }}>
                          Curso obligatorio
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                          Forma parte del plan obligatorio de la Ruta de Formación.
                        </Typography>
                      </Box>

                      <Switch
                        checked={cursoObligatorio}
                        onChange={(e) => setCursoObligatorio(e.target.checked)}
                        color="primary"
                      />
                    </Box>

                    {/* <FormControl fullWidth size="small">
                      <InputLabel id="estado-label">Estado *</InputLabel>
                      <Select
                        labelId="estado-label"
                        label="Estado *"
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                        sx={{ borderRadius: "10px" }}
                      >
                        <MenuItem value="Publicado" sx={{ fontSize: "0.85rem" }}>
                          Publicado
                        </MenuItem>
                        <MenuItem value="Borrador" sx={{ fontSize: "0.85rem" }}>
                          Borrador
                        </MenuItem>
                        <MenuItem value="Archivado" sx={{ fontSize: "0.85rem" }}>
                          Archivado
                        </MenuItem>
                      </Select>
                    </FormControl> */}
                  </Stack>
                </Paper>

                {/* Card: Descripción de la materia */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                    Descripción de la materia
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", display: "block", mt: 0.25 }}
                  >
                    Se muestra al alumno en la portada del curso en Campus Digital.
                  </Typography>

                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    placeholder="Introduce al alumno en los principios de la administración..."
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value.slice(0, 1200))}
                    inputProps={{ maxLength: 1200 }}
                    sx={{
                      mt: 2.5,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                        backgroundColor: "#ffffff",
                        fontSize: "0.875rem",
                      },
                    }}
                  />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mt: 1 }}
                  >
                    <Typography variant="caption" sx={{ color: "#64748b" }}>
                      Recomendado: 300 a 800 caracteres.
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b" }}>
                      {descripcion.length} / 1200
                    </Typography>
                  </Stack>
                </Paper>

                {/* Card 2: Ruta de Formación y orden */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                    Ruta de Formación y orden
                  </Typography>

                  <Stack spacing={2} sx={{ mt: 2 }}>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "#334155",
                          mb: 1,
                          display: "block",
                          fontSize: "0.78rem",
                        }}
                      >
                        Ruta — planes de estudio en los que estará disponible *
                      </Typography>

                      <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap alignItems="center">
                        {ANIOS_DISPONIBLES.map((ano) => {
                          const isSelected = rutasSeleccionadas.includes(ano);
                          return (
                            <Box
                              key={ano}
                              onClick={() => toggleRuta(ano)}
                              sx={{
                                px: 1.6,
                                py: 0.45,
                                borderRadius: "18px",
                                cursor: "pointer",
                                fontWeight: isSelected ? 700 : 500,
                                fontSize: "0.82rem",
                                transition: "all 0.15s ease",
                                backgroundColor: "#ffffff",
                                color: isSelected ? "#2563EB" : "#4B5563",
                                border: isSelected
                                  ? "1.5px solid #2563EB"
                                  : "1px solid #D1D5DB",
                                "&:hover": {
                                  borderColor: isSelected ? "#1D4ED8" : "#9CA3AF",
                                },
                              }}
                            >
                              {ano}
                            </Box>
                          );
                        })}
                      </Stack>
                    </Box>

                    <Box>
                      <FormControl fullWidth size="small">
                        <InputLabel id="orden-periodo-label">Orden del período *</InputLabel>
                        <Select
                          labelId="orden-periodo-label"
                          label="Orden del período *"
                          value={ordenPeriodo}
                          onChange={(e) => setOrdenPeriodo(e.target.value)}
                          sx={{ borderRadius: "10px" }}
                        >
                          <MenuItem value="Periodo 1" sx={{ fontSize: "0.85rem" }}>
                            Periodo 1
                          </MenuItem>
                          <MenuItem value="Periodo 2" sx={{ fontSize: "0.85rem" }}>
                            Periodo 2
                          </MenuItem>
                          <MenuItem value="Periodo 3" sx={{ fontSize: "0.85rem" }}>
                            Periodo 3
                          </MenuItem>
                          <MenuItem value="Periodo 4" sx={{ fontSize: "0.85rem" }}>
                            Periodo 4
                          </MenuItem>
                        </Select>
                      </FormControl>
                      <Typography
                        variant="caption"
                        sx={{ color: "#64748b", fontSize: "0.73rem", mt: 0.5, display: "block" }}
                      >
                        Define en qué orden se cursará la materia dentro del plan seleccionado.
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Stack>
            </Grid>

            {/* Columna Derecha: Ponderaciones + Módulos */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Stack spacing={3}>
                {/* Card 3: Ponderaciones */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 1.5 }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                        Ponderaciones
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#64748b" }}>
                        Distribución de la calificación *
                      </Typography>
                    </Box>

                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 800,
                        color: totalPonderacion === 100 ? "#16A34A" : "#D97706",
                        fontSize: "0.82rem",
                      }}
                    >
                      {totalPonderacion}% / 100%
                    </Typography>
                  </Stack>

                  <Stack spacing={1}>
                    {ponderacionesItems.map((item) => (
                      <Box
                        key={item.label}
                        sx={{
                          border: "1px solid #E5E7EB",
                          borderRadius: "10px",
                          py: 0.9,
                          px: 1.8,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          backgroundColor: "#ffffff",
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, color: "#111827", fontSize: "0.85rem" }}
                        >
                          {item.label}
                        </Typography>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={item.extra}
                                onChange={(e) => item.setExtra(e.target.checked)}
                                sx={{ p: 0.3 }}
                              />
                            }
                            label={
                              <Typography
                                variant="caption"
                                sx={{ color: "#6B7280", fontSize: "0.76rem" }}
                              >
                                Puntos extra
                              </Typography>
                            }
                            sx={{ mr: 0 }}
                          />

                          <TextField
                            size="small"
                            value={item.val}
                            onChange={(e) => item.setVal(e.target.value)}
                            sx={{
                              width: "65px",
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                              },
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{ color: "#6B7280", fontWeight: 600, fontSize: "0.82rem" }}
                          >
                            %
                          </Typography>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </Paper>

                {/* Card 4: Módulos */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                    Módulos
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", fontWeight: 600, display: "block", mt: 0.5, mb: 1.5 }}
                  >
                    Módulos ({modulos.length})
                  </Typography>

                  {isModulosLoading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                      <CircularProgress size={28} sx={{ color: "#111827" }} />
                    </Box>
                  ) : modulos.length === 0 ? (
                    <Box
                      sx={{
                        p: 3,
                        textAlign: "center",
                        border: "1px dashed #D1D5DB",
                        borderRadius: "10px",
                        backgroundColor: "background.default",
                        mb: 2,
                      }}
                    >
                      <Typography variant="body2" sx={{ color: "#9CA3AF", fontSize: "0.85rem" }}>
                        No hay módulos registrados en este curso.
                      </Typography>
                    </Box>
                  ) : (
                    <Stack spacing={1.2} sx={{ mb: 2 }}>
                      {modulos.map((mod, index) => (
                        <Box
                          key={mod.id}
                          sx={{
                            border: "1px solid #E5E7EB",
                            backgroundColor: "background.default",
                            borderRadius: "10px",
                            py: 1,
                            px: 1.8,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            transition: "all 0.15s ease",
                            "&:hover": {
                              backgroundColor: "#ffffff",
                              borderColor: "#D1D5DB",
                              boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.04)",
                            },
                          }}
                        >
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Stack direction="column" spacing={-0.3} sx={{ color: "#9CA3AF" }}>
                              {index > 0 ? (
                                <Tooltip title="Subir">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleMoveUp(index)}
                                    sx={{ p: 0, color: "#6B7280" }}
                                  >
                                    <KeyboardArrowUpIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              ) : null}

                              {index < modulos.length - 1 ? (
                                <Tooltip title="Bajar">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleMoveDown(index)}
                                    sx={{ p: 0, color: "#6B7280" }}
                                  >
                                    <KeyboardArrowDownIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              ) : null}

                              {modulos.length === 1 && (
                                <UnfoldMoreIcon sx={{ fontSize: 16, color: "#9CA3AF" }} />
                              )}
                            </Stack>

                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, color: "#111827", fontSize: "0.85rem" }}
                            >
                              {mod.title}
                            </Typography>
                          </Stack>

                          <Tooltip title="Eliminar módulo">
                            <IconButton
                              size="small"
                              onClick={() => handleEliminarModulo(mod.id)}
                              sx={{
                                color: "#6B7280",
                                p: 0.5,
                                "&:hover": { color: "#EF4444", backgroundColor: "#FEF2F2" },
                              }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Nombre del nuevo módulo..."
                      value={nuevoModuloNombre}
                      onChange={(e) => setNuevoModuloNombre(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAgregarModulo();
                        }
                      }}
                      sx={{
                        flex: 1,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          backgroundColor: "#ffffff",
                          fontSize: "0.85rem",
                        },
                      }}
                    />

                    <Button
                      variant="contained"
                      onClick={handleAgregarModulo}
                      sx={{
                        backgroundColor: "#111827",
                        color: "#ffffff",
                        borderRadius: "10px",
                        textTransform: "none",
                        fontWeight: 700,
                        px: 2.2,
                        py: 0.9,
                        fontSize: "0.85rem",
                        whiteSpace: "nowrap",
                        "&:hover": {
                          backgroundColor: "#1F2937",
                        },
                      }}
                    >
                      + Agregar módulo
                    </Button>
                  </Stack>

                  <Box
                    sx={{
                      backgroundColor: "background.default",
                      border: "1px solid #F3F4F6",
                      borderRadius: "10px",
                      p: 1.8,
                      mt: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: "#6B7280", fontSize: "0.8rem", lineHeight: 1.5 }}
                    >
                      La &ldquo;Información de la materia&rdquo; y los &ldquo;Elementos
                      Audiovisuales&rdquo; ahora se gestionan fuera de los módulos, a nivel de la
                      materia.
                    </Typography>
                  </Box>
                </Paper>

                {/* Card: Documentos de la materia */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                    Documentos de la materia{" "}
                    <Box
                      component="span"
                      sx={{ fontWeight: 400, color: "#64748b", fontSize: "0.85rem" }}
                    >
                      · opcionales
                    </Box>
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", display: "block", mt: 0.25 }}
                  >
                    PDF, Word o imagen. El alumno los consulta desde la información de la materia.
                  </Typography>

                  <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                    {[
                      {
                        key: "fichaTecnica",
                        label: "Ficha técnica",
                        icon: <DescriptionOutlinedIcon fontSize="small" />,
                      },
                      {
                        key: "mapaCurricular",
                        label: "Mapa curricular",
                        icon: <AccountTreeOutlinedIcon fontSize="small" />,
                      },
                      {
                        key: "mapaDeCurso",
                        label: "Mapa de curso",
                        icon: <RouteOutlinedIcon fontSize="small" />,
                      },
                      {
                        key: "rutaDeAprendizaje",
                        label: "Ruta de aprendizaje",
                        icon: <ListAltOutlinedIcon fontSize="small" />,
                      },
                      {
                        key: "documentosInformativos",
                        label: "Documentos informativos",
                        icon: <FolderOutlinedIcon fontSize="small" />,
                      },
                    ].map((doc) => {
                      const file = documentos[doc.key];
                      return (
                        <Box
                          key={doc.key}
                          sx={{
                            border: "1px solid #e2e8f0",
                            borderRadius: "12px",
                            px: 2,
                            py: 1.5,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                          }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: "8px",
                                bgcolor: "#f1f5f9",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#64748b",
                                flexShrink: 0,
                              }}
                            >
                              {doc.icon}
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, color: "#0f172a" }}
                              >
                                {doc.label}
                              </Typography>
                              <Typography
                                variant="caption"
                                noWrap
                                sx={{ color: "#64748b", display: "block" }}
                              >
                                {file ? file.name : "Sin archivo"}
                              </Typography>
                            </Box>
                          </Stack>

                          <Button
                            variant="outlined"
                            size="small"
                            component="label"
                            startIcon={<UploadFileOutlinedIcon fontSize="small" />}
                            sx={{
                              borderRadius: "8px",
                              textTransform: "none",
                              color: "#0f172a",
                              borderColor: "#e2e8f0",
                              fontWeight: 600,
                              fontSize: "0.8rem",
                              flexShrink: 0,
                              "&:hover": {
                                borderColor: "#cbd5e1",
                                bgcolor: "#f8fafc",
                              },
                            }}
                          >
                            Subir
                            <input
                              type="file"
                              hidden
                              accept=".pdf,.doc,.docx,image/*"
                              onChange={(e) => {
                                const selected = e.target.files?.[0] || null;
                                setDocumentos((prev) => ({
                                  ...prev,
                                  [doc.key]: selected,
                                }));
                              }}
                            />
                          </Button>
                        </Box>
                      );
                    })}
                  </Stack>
                </Paper>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};

export default EditarCurso;