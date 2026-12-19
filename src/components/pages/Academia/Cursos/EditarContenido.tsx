import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import NavigateNext from "@mui/icons-material/NavigateNext";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import SyncOutlined from "@mui/icons-material/SyncOutlined";
import { useMainPaddingEffect } from "../../../../context/MainLayoutContext";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";

type ViewMode = "multiview" | "edit" | "current";
type ContenidoStatus = "published" | "scheduled" | "draft";
type TipoElementoContenido =
  | "Lectura"
  | "Video"
  | "Audio"
  | "Actividad"
  | "Foro"
  | "Evaluación"
  | "Interactivo";

export interface ArchivoContenidoInfo {
  nombre: string;
  extension: string;
  tamanoLabel: string;
  fechaActualizacionLabel: string;
  url?: string;
}

export interface EditarContenidoProps {
  courseTitle?: string;
  courseInitials?: string;
  moduleShortTitle?: string;
  initialTitulo?: string;
  initialTipo?: TipoElementoContenido;
  initialDuracionMin?: number;
  initialStatus?: ContenidoStatus;
  initialScheduledDate?: string;
  initialObligatorio?: boolean;
  initialArchivo?: ArchivoContenidoInfo;
  pdfTotalPages?: number;
  pdfUrl?: string;
  isSaving?: boolean;
  onSave?: (payload: {
    titulo: string;
    tipo: TipoElementoContenido;
    duracionMin: number;
    status: ContenidoStatus;
    scheduledDate?: string;
    obligatorio: boolean;
    nuevoArchivo: File | null;
  }) => void;
}

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: "multiview", label: "Multivista" },
  { value: "edit", label: "Solo edición" },
  { value: "current", label: "Solo versión actual" },
];

const TIPOS_ELEMENTO: TipoElementoContenido[] = [
  "Lectura",
  "Video",
  "Audio",
  "Actividad",
  "Foro",
  "Evaluación",
  "Interactivo",
];

const ESTADOS_SEGMENTED: {
  value: ContenidoStatus;
  label: string;
  dotColor: string;
  helperText: string;
}[] = [
  {
    value: "published",
    label: "Publicado",
    dotColor: "#16a34a",
    helperText: "Visible para los alumnos en cuanto guardes.",
  },
  {
    value: "scheduled",
    label: "Programado",
    dotColor: "#2563eb",
    helperText: "Se publicará automáticamente en la fecha programada.",
  },
  {
    value: "draft",
    label: "Borrador",
    dotColor: "#94a3b8",
    helperText: "Oculto para los alumnos hasta que cambies su estado a Publicado.",
  },
];

const DEFAULT_ARCHIVO: ArchivoContenidoInfo = {
  nombre: "Presentación del módulo.pdf",
  extension: "PDF",
  tamanoLabel: "2.4 MB",
  fechaActualizacionLabel: "10 ene 2026",
};

const EditarContenido: React.FC<EditarContenidoProps> = ({
  courseTitle = "Fundamentos de Administración",
  courseInitials = "AG",
  moduleShortTitle = "Módulo 1",
  initialTitulo = "Presentación del módulo — Mód. 1",
  initialTipo = "Lectura",
  initialDuracionMin = 15,
  initialStatus = "published",
  initialScheduledDate = "2026-11-14",
  initialObligatorio = true,
  initialArchivo = DEFAULT_ARCHIVO,
  pdfTotalPages = 3,
  pdfUrl,
  isSaving = false,
  onSave,
}) => {
  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);

  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("multiview");

  // Estado del formulario de edición
  const [titulo, setTitulo] = useState<string>(initialTitulo);
  const [tipo, setTipo] = useState<TipoElementoContenido>(initialTipo);
  const [duracionMin, setDuracionMin] = useState<number>(initialDuracionMin);
  const [status, setStatus] = useState<ContenidoStatus>(initialStatus);
  const [scheduledDate, setScheduledDate] = useState<string>(initialScheduledDate);
  const [obligatorio, setObligatorio] = useState<boolean>(initialObligatorio);
  const [archivoActual, setArchivoActual] =
    useState<ArchivoContenidoInfo>(initialArchivo);
  const [nuevoArchivo, setNuevoArchivo] = useState<File | null>(null);

  // Estado del visor PDF de la versión actual
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomPercent] = useState<number>(100);

  const currentStatusMeta =
    ESTADOS_SEGMENTED.find((s) => s.value === status) || ESTADOS_SEGMENTED[0];

  const handleBack = () => {
    navigate(-1);
  };

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toUpperCase() || "ARCHIVO";
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);

    setNuevoArchivo(file);
    setArchivoActual({
      nombre: file.name,
      extension: ext,
      tamanoLabel: `${sizeMb} MB`,
      fechaActualizacionLabel: "recién seleccionado",
      url: URL.createObjectURL(file),
    });
  };

  const handleGuardar = () => {
    if (onSave) {
      onSave({
        titulo,
        tipo,
        duracionMin,
        status,
        scheduledDate: status === "scheduled" ? scheduledDate : undefined,
        obligatorio,
        nuevoArchivo,
      });
    }
  };

  const showCurrentVersion = viewMode === "multiview" || viewMode === "current";
  const showEditPanel = viewMode === "multiview" || viewMode === "edit";

  return (
    <Box sx={{ bgcolor: "#f8fafc", minHeight: "100%" }}>
      {/* Header Sticky */}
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
            flexWrap: { xs: "wrap", md: "nowrap" },
            py: { xs: 1, md: 0 },
          }}
        >
          {/* Izquierda: Volver + Icono documento + Título y subtítulo */}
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
              <DescriptionOutlined fontSize="small" />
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
                Editar contenido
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
                {titulo || initialTitulo}
              </Typography>
            </Box>
          </Stack>

          {/* Derecha: Selector de vista + Cancelar + Guardar cambios */}
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ flexShrink: 0, flexWrap: "wrap" }}
          >
            <Box
              sx={{
                display: "inline-flex",
                p: 0.4,
                borderRadius: 2,
                bgcolor: "#f1f5f9",
                border: "1px solid #e2e8f0",
              }}
            >
              {VIEW_MODES.map((item) => {
                const active = viewMode === item.value;
                return (
                  <Button
                    key={item.value}
                    size="small"
                    disableElevation
                    onClick={() => setViewMode(item.value)}
                    sx={{
                      textTransform: "none",
                      fontSize: "0.78rem",
                      fontWeight: active ? 700 : 500,
                      px: 1.5,
                      py: 0.45,
                      borderRadius: 1.5,
                      bgcolor: active ? "#ffffff" : "transparent",
                      color: active ? "#0f172a" : "#64748b",
                      boxShadow: active
                        ? "0 1px 2px rgba(15, 23, 42, 0.06)"
                        : "none",
                      "&:hover": {
                        bgcolor: active ? "#ffffff" : "rgba(255,255,255,0.5)",
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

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
              disabled={isSaving}
              startIcon={
                isSaving ? <CircularProgress size={15} color="inherit" /> : null
              }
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
              {isSaving ? "Guardando..." : "Guardar cambios"}
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Contenido de las 2 cards */}
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ maxWidth: 1440, mx: "auto" }}>
          <Grid container spacing={3} alignItems="flex-start">
            {/* Card Izquierda: VERSIÓN ACTUAL */}
            {showCurrentVersion && (
              <Grid size={{ xs: 12, lg: viewMode === "multiview" ? 6 : 12 }}>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                    overflow: "hidden",
                  }}
                >
                  {/* Encabezado y Breadcrumbs */}
                  <Box sx={{ p: { xs: 2.5, sm: 3 }, pb: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                      <Typography
                        variant="overline"
                        sx={{
                          fontWeight: 700,
                          color: "#0f172a",
                          letterSpacing: "0.06em",
                          lineHeight: 1.2,
                        }}
                      >
                        VERSIÓN ACTUAL
                      </Typography>
                      <Chip
                        label="Lo que ve el alumno hoy"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.68rem",
                          fontWeight: 600,
                          bgcolor: "#f1f5f9",
                          color: "#475569",
                        }}
                      />
                    </Stack>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        alignItems="center"
                        sx={{ minWidth: 0 }}
                      >
                        <Avatar
                          variant="rounded"
                          sx={{
                            width: 26,
                            height: 26,
                            bgcolor: "#0f172a",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            borderRadius: 1.5,
                            flexShrink: 0,
                          }}
                        >
                          {courseInitials}
                        </Avatar>

                        <Breadcrumbs
                          separator={
                            <NavigateNext
                              fontSize="small"
                              sx={{ color: "#94a3b8", fontSize: 16 }}
                            />
                          }
                          sx={{
                            "& .MuiBreadcrumbs-ol": { flexWrap: "nowrap" },
                            "& .MuiBreadcrumbs-separator": { mx: 0.4 },
                          }}
                        >
                          <Typography variant="caption" noWrap sx={{ color: "#64748b" }}>
                            {courseTitle}
                          </Typography>
                          <Typography variant="caption" noWrap sx={{ color: "#64748b" }}>
                            {moduleShortTitle}
                          </Typography>
                          <Typography variant="caption" noWrap sx={{ color: "#64748b" }}>
                            {initialTitulo}
                          </Typography>
                        </Breadcrumbs>
                      </Stack>

                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          label={
                            initialStatus === "published"
                              ? "Publicado"
                              : initialStatus === "scheduled"
                              ? "Programado"
                              : "Borrador"
                          }
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            bgcolor: "#ecfdf5",
                            color: "#15803d",
                            border: "1px solid #bbf7d0",
                          }}
                        />
                        {initialObligatorio && (
                          <Chip
                            label="Obligatorio"
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              bgcolor: "#eff6ff",
                              color: "#2563eb",
                              border: "1px solid #bfdbfe",
                            }}
                          />
                        )}
                      </Stack>
                    </Box>
                  </Box>

                  {/* Visor de PDF */}
                  <Box sx={{ bgcolor: "#404040" }}>
                    {/* Toolbar oscura superior del visor PDF */}
                    <Box
                      sx={{
                        px: 2,
                        py: 1,
                        bgcolor: "#2f3133",
                        color: "#f1f5f9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                        <PictureAsPdfOutlined sx={{ fontSize: 18, color: "#f87171" }} />
                        <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
                          {initialArchivo.nombre}
                        </Typography>
                      </Stack>

                      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                        <IconButton
                          size="small"
                          disabled={currentPage <= 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          sx={{ color: "#e2e8f0", p: 0.25 }}
                        >
                          <KeyboardArrowUpIcon fontSize="small" />
                        </IconButton>

                        <Typography variant="caption" sx={{ color: "#e2e8f0", fontWeight: 500 }}>
                          {currentPage} / {pdfTotalPages}
                        </Typography>

                        <IconButton
                          size="small"
                          disabled={currentPage >= pdfTotalPages}
                          onClick={() =>
                            setCurrentPage((p) => Math.min(pdfTotalPages, p + 1))
                          }
                          sx={{ color: "#e2e8f0", p: 0.25 }}
                        >
                          <KeyboardArrowDownIcon fontSize="small" />
                        </IconButton>

                        <Box
                          sx={{
                            width: "1px",
                            height: 14,
                            bgcolor: "rgba(255,255,255,0.2)",
                            mx: 0.5,
                          }}
                        />

                        <Typography variant="caption" sx={{ color: "#e2e8f0" }}>
                          {zoomPercent}%
                        </Typography>

                        <IconButton
                          size="small"
                          component={pdfUrl ? "a" : "button"}
                          href={pdfUrl}
                          download={initialArchivo.nombre}
                          sx={{ color: "#e2e8f0", p: 0.35 }}
                        >
                          <FileDownloadOutlined sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Stack>
                    </Box>

                    {/* Lienzo de página del PDF */}
                    <Box
                      sx={{
                        p: { xs: 2, sm: 3.5 },
                        display: "flex",
                        justifyContent: "center",
                        minHeight: 460,
                      }}
                    >
                      {pdfUrl ? (
                        <Box
                          component="iframe"
                          src={`${pdfUrl}#page=${currentPage}`}
                          title={initialArchivo.nombre}
                          sx={{
                            width: "100%",
                            maxWidth: 520,
                            minHeight: 480,
                            border: "none",
                            bgcolor: "#ffffff",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.35)",
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: "100%",
                            maxWidth: 460,
                            minHeight: 460,
                            bgcolor: "#ffffff",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.35)",
                            p: { xs: 3, sm: 4.5 },
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            fontFamily: "Georgia, 'Times New Roman', serif",
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "#64748b",
                                letterSpacing: "0.08em",
                                fontWeight: 600,
                                display: "block",
                                mb: 1.5,
                              }}
                            >
                              MÓDULO 1 · PRESENTACIÓN
                            </Typography>

                            <Typography
                              variant="h5"
                              sx={{
                                fontFamily: "Georgia, 'Times New Roman', serif",
                                fontWeight: 700,
                                color: "#0f172a",
                                mb: 0.75,
                              }}
                            >
                              Introducción a la Administración
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: "Georgia, 'Times New Roman', serif",
                                fontStyle: "italic",
                                color: "#475569",
                                mb: 2.5,
                              }}
                            >
                              Objetivos, alcance y forma de trabajo del módulo
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: "Georgia, 'Times New Roman', serif",
                                color: "#1e293b",
                                lineHeight: 1.65,
                                mb: 2,
                              }}
                            >
                              La administración es el proceso de planear, organizar, dirigir y
                              controlar los recursos de una organización para alcanzar sus
                              objetivos de manera eficiente.
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: "Georgia, 'Times New Roman', serif",
                                color: "#1e293b",
                                lineHeight: 1.65,
                                mb: 2,
                              }}
                            >
                              En este módulo revisarás el origen de la disciplina, sus
                              principales enfoques y el papel del administrador en
                              organizaciones contemporáneas.
                            </Typography>

                            <Box
                              component="ul"
                              sx={{
                                pl: 2.5,
                                m: 0,
                                color: "#1e293b",
                                fontSize: "0.85rem",
                                lineHeight: 1.8,
                              }}
                            >
                              <li>Identificar las funciones del proceso administrativo.</li>
                              <li>Distinguir los enfoques clásico, humanista y sistémico.</li>
                              <li>Relacionar cada función con un caso empresarial real.</li>
                            </Box>
                          </Box>

                          <Box
                            sx={{
                              pt: 2,
                              mt: 4,
                              borderTop: "1px solid #e2e8f0",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                              AG College · {courseTitle}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                              Página {currentPage}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            )}

            {/* Card Derecha: EDICIÓN */}
            {showEditPanel && (
              <Grid size={{ xs: 12, lg: viewMode === "multiview" ? 6 : 12 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  {/* Encabezado EDICIÓN */}
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2.5 }}>
                    <Typography
                      variant="overline"
                      sx={{
                        fontWeight: 700,
                        color: "#0f172a",
                        letterSpacing: "0.06em",
                        lineHeight: 1.2,
                      }}
                    >
                      EDICIÓN
                    </Typography>
                    <Chip
                      label="Mismos campos que al crear"
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        bgcolor: "#eff6ff",
                        color: "#2563eb",
                      }}
                    />
                  </Stack>

                  <Stack spacing={2.25}>
                    {/* Nombre del elemento * */}
                    <TextField
                      fullWidth
                      size="small"
                      label="Nombre del elemento *"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          backgroundColor: "#ffffff",
                          fontWeight: 500,
                        },
                      }}
                    />

                    {/* Tipo de elemento * + Duración (min) * */}
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 9 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="tipo-label">Tipo de elemento</InputLabel>
                            <Select
                            labelId="tipo-label"
                            label="Tipo de elemento"
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                            sx={{ borderRadius: "10px" }}
                            >
                            {TIPOS_ELEMENTO.map((item) => (
                                <MenuItem key={item} value={item} sx={{ fontSize: "0.85rem" }}>
                                {item}
                                </MenuItem>
                            ))}
                            </Select>
                        </FormControl>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Duración (min) *"
                          value={duracionMin}
                          onChange={(e) =>
                            setDuracionMin(Math.max(0, Number(e.target.value) || 0))
                          }
                          inputProps={{ min: 0 }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "10px",
                              backgroundColor: "#ffffff",
                            },
                          }}
                        />
                      </Grid>
                    </Grid>

                    {/* Estado (Segmented control con punto de color) */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "#334155",
                          display: "block",
                          mb: 1,
                        }}
                      >
                        Estado
                      </Typography>

                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                      >
                        <Box
                          sx={{
                            display: "inline-flex",
                            p: 0.45,
                            borderRadius: 2.5,
                            bgcolor: "#f1f5f9",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          {ESTADOS_SEGMENTED.map((item) => {
                            const active = status === item.value;
                            return (
                              <Button
                                key={item.value}
                                size="small"
                                disableElevation
                                onClick={() => setStatus(item.value)}
                                sx={{
                                  textTransform: "none",
                                  fontSize: "0.8rem",
                                  fontWeight: active ? 700 : 500,
                                  px: 1.75,
                                  py: 0.5,
                                  borderRadius: 2,
                                  bgcolor: active ? "#ffffff" : "transparent",
                                  color: active ? "#0f172a" : "#64748b",
                                  boxShadow: active
                                    ? "0 1px 2px rgba(15, 23, 42, 0.06)"
                                    : "none",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 0.85,
                                  "&:hover": {
                                    bgcolor: active
                                      ? "#ffffff"
                                      : "rgba(255,255,255,0.5)",
                                  },
                                }}
                              >
                                <Box
                                  component="span"
                                  sx={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: "50%",
                                    bgcolor: item.dotColor,
                                    flexShrink: 0,
                                  }}
                                />
                                {item.label}
                              </Button>
                            );
                          })}
                        </Box>

                        {status === "scheduled" && (
                          <TextField
                            size="small"
                            type="date"
                            value={scheduledDate}
                            onChange={(e) => setScheduledDate(e.target.value)}
                            sx={{
                              width: 155,
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "10px",
                                fontSize: "0.82rem",
                              },
                            }}
                          />
                        )}
                      </Stack>

                      <Typography
                        variant="caption"
                        sx={{ color: "#64748b", display: "block", mt: 0.85 }}
                      >
                        {currentStatusMeta.helperText}
                      </Typography>
                    </Box>

                    {/* Elemento obligatorio */}
                    <Box
                      sx={{
                        px: 2,
                        py: 1.35,
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        bgcolor: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 700, color: "#0f172a" }}
                        >
                          Elemento obligatorio
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                          El alumno debe completarlo para terminar el módulo.
                        </Typography>
                      </Box>

                      <Switch
                        checked={obligatorio}
                        onChange={(e) => setObligatorio(e.target.checked)}
                        color="primary"
                      />
                    </Box>

                    {/* Sección Archivo */}
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "#334155",
                          display: "block",
                          mb: 1,
                        }}
                      >
                        Archivo
                      </Typography>

                      <input
                        ref={fileInputRef}
                        type="file"
                        hidden
                        onChange={handleFileChange}
                      />

                      <Stack spacing={1.25}>
                        {/* Tarjeta del archivo actual */}
                        <Box
                          sx={{
                            px: 2,
                            py: 1.5,
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                            bgcolor: "#fafafa",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1.5,
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                            sx={{ minWidth: 0 }}
                          >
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
                              <DescriptionOutlined fontSize="small" />
                            </Box>

                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                noWrap
                                sx={{ fontWeight: 700, color: "#0f172a" }}
                              >
                                {archivoActual.nombre}
                              </Typography>
                              <Typography
                                variant="caption"
                                noWrap
                                sx={{ color: "#64748b", display: "block" }}
                              >
                                {archivoActual.extension} · {archivoActual.tamanoLabel} ·
                                actualizado el {archivoActual.fechaActualizacionLabel}
                              </Typography>
                            </Box>
                          </Stack>

                          <Chip
                            label={archivoActual.extension}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              bgcolor: "#f1f5f9",
                              color: "#475569",
                              borderRadius: 1.5,
                              flexShrink: 0,
                            }}
                          />
                        </Box>

                        {/* Botón dashed para reemplazar archivo */}
                        <Button
                          variant="outlined"
                          startIcon={<SyncOutlined sx={{ fontSize: 18, color: "#16a34a" }} />}
                          onClick={handleTriggerFilePicker}
                          sx={{
                            py: 1.25,
                            borderRadius: "12px",
                            borderStyle: "dashed",
                            borderColor: "#cbd5e1",
                            color: "#475569",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            bgcolor: "#ffffff",
                            "&:hover": {
                              borderStyle: "dashed",
                              borderColor: "#94a3b8",
                              bgcolor: "#f8fafc",
                            },
                          }}
                        >
                          Reemplazar con una nueva versión
                        </Button>
                      </Stack>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};

export default EditarContenido;