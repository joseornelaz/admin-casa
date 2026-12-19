import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import ForumOutlined from "@mui/icons-material/ForumOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import LockOutlined from "@mui/icons-material/LockOutlined";
import NavigateNext from "@mui/icons-material/NavigateNext";
import QuizOutlined from "@mui/icons-material/QuizOutlined";
import { useMainPaddingEffect } from "../../../../context/MainLayoutContext";

type ViewMode = "multiview" | "edit" | "current";
type ElementType = "content" | "activity" | "forum" | "evaluation";
type ElementStatus = "published" | "scheduled" | "draft";
type SelectorTipoElemento =
  | "Lectura"
  | "Video"
  | "Audio"
  | "Actividad"
  | "Foro"
  | "Evaluación"
  | "Interactivo";

export interface ModuloVersionElemento {
  id: string | number;
  title: string;
  type: ElementType;
  typeLabel?: string;
  selectorTipo?: SelectorTipoElemento;
  formatLabel?: string;
  durationMinutes: number;
  isMandatory?: boolean;
  status: ElementStatus;
  scheduledLabel?: string;
  scheduledDateInput?: string; // Formato YYYY-MM-DD para input type="date"
}

interface EditarModuloProps {
  courseTitle?: string;
  courseInitials?: string;
  moduleTitle?: string;
  progressPercent?: number;
  isPublished?: boolean;
  isMandatory?: boolean;
  elementos?: ModuloVersionElemento[];
  isSaving?: boolean;
  onSave?: (payload: {
    titulo: string;
    moduloObligatorio: boolean;
    candadoAvance: boolean;
    elementos: ModuloVersionElemento[];
  }) => void;
}

const TIPOS_ELEMENTO_SELECT: SelectorTipoElemento[] = [
  "Lectura",
  "Video",
  "Audio",
  "Actividad",
  "Foro",
  "Evaluación",
  "Interactivo",
];

const ESTADOS_ELEMENTO_SELECT: { value: ElementStatus; label: string }[] = [
  { value: "published", label: "Publicado" },
  { value: "scheduled", label: "Programado" },
  { value: "draft", label: "Borrador" },
];

const DEFAULT_ELEMENTOS: ModuloVersionElemento[] = [
  {
    id: 1,
    title: "Presentación del módulo",
    type: "content",
    typeLabel: "Contenido",
    selectorTipo: "Lectura",
    formatLabel: "PDF",
    durationMinutes: 15,
    isMandatory: true,
    status: "published",
  },
  {
    id: 2,
    title: "Lectura complementaria",
    type: "content",
    typeLabel: "Contenido",
    selectorTipo: "Lectura",
    formatLabel: "PDF",
    durationMinutes: 20,
    isMandatory: false,
    status: "scheduled",
    scheduledLabel: "14 nov",
    scheduledDateInput: "2026-11-14",
  },
  {
    id: 3,
    title: "Actividad diagnóstica",
    type: "activity",
    typeLabel: "Actividad",
    selectorTipo: "Actividad",
    formatLabel: "SCORM",
    durationMinutes: 30,
    isMandatory: true,
    status: "published",
  },
  {
    id: 4,
    title: "Caso práctico",
    type: "activity",
    typeLabel: "Actividad",
    selectorTipo: "Actividad",
    formatLabel: "HTML",
    durationMinutes: 45,
    isMandatory: true,
    status: "draft",
  },
  {
    id: 5,
    title: "Foro de discusión",
    type: "forum",
    typeLabel: "Foro",
    selectorTipo: "Foro",
    formatLabel: "HTML",
    durationMinutes: 20,
    isMandatory: false,
    status: "published",
  },
  {
    id: 6,
    title: "Foro de dudas",
    type: "forum",
    typeLabel: "Foro",
    selectorTipo: "Foro",
    formatLabel: "HTML",
    durationMinutes: 10,
    isMandatory: false,
    status: "scheduled",
    scheduledLabel: "21 nov",
    scheduledDateInput: "2026-11-21",
  },
  {
    id: 7,
    title: "Evaluación final",
    type: "evaluation",
    typeLabel: "Evaluación",
    selectorTipo: "Evaluación",
    formatLabel: "JSON",
    durationMinutes: 40,
    isMandatory: true,
    status: "published",
  },
];

const ELEMENT_CONFIG: Record<
  ElementType,
  { defaultLabel: string; color: string; bgColor: string; Icon: React.ElementType }
> = {
  content: {
    defaultLabel: "Contenido",
    color: "#3b82f6",
    bgColor: "#eff6ff",
    Icon: DescriptionOutlined,
  },
  activity: {
    defaultLabel: "Actividad",
    color: "#8b5cf6",
    bgColor: "#f5f3ff",
    Icon: AssignmentOutlined,
  },
  forum: {
    defaultLabel: "Foro",
    color: "#06b6d4",
    bgColor: "#ecfeff",
    Icon: ForumOutlined,
  },
  evaluation: {
    defaultLabel: "Evaluación",
    color: "#d97706",
    bgColor: "#fef3c7",
    Icon: QuizOutlined,
  },
};

const mapSelectorToElementType = (selector: SelectorTipoElemento): ElementType => {
  if (selector === "Actividad" || selector === "Interactivo") return "activity";
  if (selector === "Foro") return "forum";
  if (selector === "Evaluación") return "evaluation";
  return "content";
};

const formatShortDateFromInput = (dateStr?: string): string | undefined => {
  if (!dateStr) return undefined;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  if (Number.isNaN(day) || monthIndex < 0 || monthIndex > 11) return dateStr;
  return `${day} ${months[monthIndex]}`;
};

const ElementStatusChip: React.FC<{
  status: ElementStatus;
  scheduledLabel?: string;
}> = ({ status, scheduledLabel }) => {
  if (status === "published") {
    return (
      <Chip
        label="Publicado"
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
    );
  }

  if (status === "scheduled") {
    return (
      <Chip
        label={scheduledLabel ? `Programado · ${scheduledLabel}` : "Programado"}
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
    );
  }

  return (
    <Chip
      label="Borrador"
      size="small"
      sx={{
        height: 22,
        fontSize: "0.72rem",
        fontWeight: 500,
        bgcolor: "#f8fafc",
        color: "#64748b",
        border: "1px solid #e2e8f0",
      }}
    />
  );
};

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: "multiview", label: "Multivista" },
  { value: "edit", label: "Solo edición" },
  { value: "current", label: "Solo versión actual" },
];

const EditarModulo: React.FC<EditarModuloProps> = ({
  courseTitle = "Fundamentos de Administración",
  courseInitials = "AG",
  moduleTitle = "Módulo 1 — Introducción",
  progressPercent = 0,
  isPublished = true,
  isMandatory = true,
  elementos: elementosIniciales = DEFAULT_ELEMENTOS,
  isSaving = false,
  onSave,
}) => {
  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);

  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("multiview");

  // Estado editable del módulo
  const [nombreModulo, setNombreModulo] = useState<string>(moduleTitle);
  const [moduloObligatorio, setModuloObligatorio] = useState<boolean>(isMandatory);
  const [candadoAvance, setCandadoAvance] = useState<boolean>(false);
  const [elementosEditables, setElementosEditables] =
    useState<ModuloVersionElemento[]>(elementosIniciales);

  const totalElementos = elementosEditables.length;
  const totalMinutos = useMemo(
    () => elementosEditables.reduce((acc, item) => acc + (item.durationMinutes || 0), 0),
    [elementosEditables]
  );

  const countsByStatus = useMemo(() => {
    let published = 0;
    let scheduled = 0;
    let draft = 0;
    for (const el of elementosEditables) {
      if (el.status === "published") published += 1;
      else if (el.status === "scheduled") scheduled += 1;
      else draft += 1;
    }
    return { published, scheduled, draft };
  }, [elementosEditables]);

  // Reordenamiento arriba / abajo (misma mecánica de intercambio de CursoDrawer)
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setElementosEditables((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === elementosEditables.length - 1) return;
    setElementosEditables((prev) => {
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const handleDeleteElemento = (id: string | number) => {
    setElementosEditables((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddElemento = () => {
    const newId = `el-${Date.now()}`;
    const nuevo: ModuloVersionElemento = {
      id: newId,
      title: `Nuevo elemento ${elementosEditables.length + 1}`,
      type: "content",
      typeLabel: "Contenido",
      selectorTipo: "Lectura",
      formatLabel: "PDF",
      durationMinutes: 15,
      isMandatory: true,
      status: "draft",
    };
    setElementosEditables((prev) => [...prev, nuevo]);
  };

  const handleUpdateElemento = (
    id: string | number,
    patch: Partial<ModuloVersionElemento>
  ) => {
    setElementosEditables((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleGuardar = () => {
    if (onSave) {
      onSave({
        titulo: nombreModulo,
        moduloObligatorio,
        candadoAvance,
        elementos: elementosEditables,
      });
    }
  };

  const showCurrentVersion = viewMode === "multiview" || viewMode === "current";
  const showEditPanel = viewMode === "multiview" || viewMode === "edit";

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
            flexWrap: { xs: "wrap", md: "nowrap" },
            py: { xs: 1, md: 0 },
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
              <FolderOutlined fontSize="small" />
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
                Editar módulo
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
                {totalElementos} elementos · {totalMinutos} min en total
              </Typography>
            </Box>
          </Stack>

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
              {isSaving ? "Guardando..." : "Guardar módulo"}
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Contenido de las 2 cards */}
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{  mx: "auto" }}>
          <Grid container spacing={3} alignItems="flex-start">
            {/* Card 1: Versión actual */}
            {showCurrentVersion && (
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
                      mb: 2.5,
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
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
                          "& .MuiBreadcrumbs-separator": { mx: 0.5 },
                        }}
                      >
                        <Typography variant="caption" noWrap sx={{ color: "#64748b" }}>
                          {courseTitle}
                        </Typography>
                        <Typography variant="caption" noWrap sx={{ color: "#64748b" }}>
                          {moduleTitle}
                        </Typography>
                      </Breadcrumbs>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center">
                      {isPublished && (
                        <Chip
                          label="Publicado"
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
                      )}
                      {isMandatory && (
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

                  <Box sx={{ mb: 2.5 }}>
                    <Typography
                      variant="overline"
                      sx={{
                        color: "#64748b",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        display: "block",
                        lineHeight: 1.2,
                      }}
                    >
                      MÓDULO
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, color: "#0f172a", mt: 0.4, mb: 1.25 }}
                    >
                      {moduleTitle}
                    </Typography>

                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ maxWidth: 280 }}>
                      <LinearProgress
                        variant="determinate"
                        value={progressPercent}
                        sx={{
                          flex: 1,
                          height: 6,
                          borderRadius: 3,
                          bgcolor: "#f1f5f9",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 3,
                            bgcolor: "#2563eb",
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: "#64748b", whiteSpace: "nowrap" }}
                      >
                        {progressPercent}% completado
                      </Typography>
                    </Stack>
                  </Box>

                  <Box
                    sx={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 2.5,
                      overflow: "hidden",
                    }}
                  >
                    {elementosIniciales.length === 0 ? (
                      <Box sx={{ p: 3.5, textAlign: "center" }}>
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          No hay elementos en este módulo.
                        </Typography>
                      </Box>
                    ) : (
                      elementosIniciales.map((item, idx) => {
                        const config = ELEMENT_CONFIG[item.type] || ELEMENT_CONFIG.content;
                        const IconComponent = config.Icon;
                        const isDraft = item.status === "draft";

                        return (
                          <React.Fragment key={item.id}>
                            {idx > 0 && <Divider sx={{ borderColor: "#f1f5f9", m:0 }} />}
                            <Box
                              sx={{
                                px: 2,
                                py: 1.5,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1.5,
                                opacity: isDraft ? 0.5 : 1,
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
                                    width: 34,
                                    height: 34,
                                    borderRadius: 2,
                                    bgcolor: config.bgColor,
                                    color: config.color,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                  }}
                                >
                                  <IconComponent fontSize="small" />
                                </Box>

                                <Box sx={{ minWidth: 0 }}>
                                  <Typography
                                    variant="body2"
                                    noWrap
                                    sx={{ fontWeight: 600, color: "#0f172a" }}
                                  >
                                    {item.title}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    noWrap
                                    sx={{ color: "#64748b", display: "block" }}
                                  >
                                    {item.typeLabel || config.defaultLabel} ·{" "}
                                    {item.durationMinutes} min
                                  </Typography>
                                </Box>
                              </Stack>

                              <Stack
                                direction="row"
                                spacing={1.25}
                                alignItems="center"
                                sx={{ flexShrink: 0 }}
                              >
                                {item.isMandatory && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "#2563eb",
                                      fontWeight: 600,
                                      display: { xs: "none", sm: "inline" },
                                    }}
                                  >
                                    Obligatorio
                                  </Typography>
                                )}

                                <ElementStatusChip
                                  status={item.status}
                                  scheduledLabel={item.scheduledLabel}
                                />

                                <LockOutlined sx={{ fontSize: 16, color: "#94a3b8" }} />
                              </Stack>
                            </Box>
                          </React.Fragment>
                        );
                      })
                    )}
                  </Box>
                </Paper>
              </Grid>
            )}

            {/* Card 2: Edición */}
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
                      label="Los cambios se aplican al guardar"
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
                    {/* Nombre del módulo * */}
                    <TextField
                      fullWidth
                      size="small"
                      label="Nombre del módulo *"
                      value={nombreModulo}
                      onChange={(e) => setNombreModulo(e.target.value)}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          backgroundColor: "#ffffff",
                          fontWeight: 500,
                        },
                      }}
                    />

                    {/* Sección Avance */}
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
                        Avance
                      </Typography>

                      <Stack spacing={1.25}>
                        {/* Módulo obligatorio */}
                        <Box
                          sx={{
                            px: 2,
                            py: 1.25,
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
                              Módulo obligatorio
                            </Typography>
                            <Typography variant="caption" sx={{ color: "#64748b" }}>
                              Cuenta para concluir el curso.
                            </Typography>
                          </Box>

                          <Switch
                            checked={moduloObligatorio}
                            onChange={(e) => setModuloObligatorio(e.target.checked)}
                            color="primary"
                          />
                        </Box>

                        {/* Candado de avance */}
                        <Box
                          sx={{
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            overflow: "hidden",
                          }}
                        >
                          <Box
                            sx={{
                              px: 2,
                              py: 1.25,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 2,
                            }}
                          >
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Box
                                sx={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: 2,
                                  bgcolor: "#f8fafc",
                                  border: "1px solid #e2e8f0",
                                  color: "#94a3b8",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0,
                                }}
                              >
                                <LockOutlined fontSize="small" />
                              </Box>
                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 700, color: "#0f172a" }}
                                >
                                  Candado de avance
                                </Typography>
                                <Typography variant="caption" sx={{ color: "#64748b" }}>
                                  El alumno solo podrá entrar a este módulo después de cumplir una
                                  condición.
                                </Typography>
                              </Box>
                            </Stack>

                            <Switch
                              checked={candadoAvance}
                              onChange={(e) => setCandadoAvance(e.target.checked)}
                              color="primary"
                            />
                          </Box>

                          <Divider sx={{ borderColor: "#f1f5f9", m:0  }} />
                          <Box
                            sx={{
                              px: 2,
                              py: 1,
                              bgcolor: "#fafafa",
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <InfoOutlined sx={{ fontSize: 15, color: "#64748b" }} />
                            <Typography variant="caption" sx={{ color: "#64748b" }}>
                              {candadoAvance
                                ? "Candado activo: se requerirá completar la condición configurada."
                                : "Sin candado: el módulo está disponible desde el inicio del curso."}
                            </Typography>
                          </Box>
                        </Box>
                      </Stack>
                    </Box>

                    {/* Sección Elementos (N) */}
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 1,
                          mb: 1.25,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 700, color: "#0f172a" }}
                        >
                          Elementos ({totalElementos})
                        </Typography>

                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Chip
                            label={`${countsByStatus.published} publicados`}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              bgcolor: "#ecfdf5",
                              color: "#15803d",
                              border: "1px solid #bbf7d0",
                            }}
                          />
                          <Chip
                            label={`${countsByStatus.scheduled} programados`}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              bgcolor: "#eff6ff",
                              color: "#2563eb",
                              border: "1px solid #bfdbfe",
                            }}
                          />
                          <Chip
                            label={`${countsByStatus.draft} borrador`}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              bgcolor: "#f1f5f9",
                              color: "#64748b",
                              border: "1px solid #e2e8f0",
                            }}
                          />
                        </Stack>
                      </Box>

                      <Stack spacing={1.5}>
                        {elementosEditables.map((item, index) => {
                          const config =
                            ELEMENT_CONFIG[item.type] || ELEMENT_CONFIG.content;
                          const IconComponent = config.Icon;
                          const selectorValue: SelectorTipoElemento =
                            item.selectorTipo || "Lectura";
                          const isMandatoryItem = Boolean(item.isMandatory);

                          return (
                            <Box
                              key={item.id}
                              sx={{
                                p: 1.75,
                                borderRadius: "12px",
                                border: "1px solid #e2e8f0",
                                bgcolor: "#ffffff",
                              }}
                            >
                              {/* Fila superior del elemento: flechas arriba/abajo + índice + icono/título + estado + borrar */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1,
                                  mb: 1.5,
                                }}
                              >
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  sx={{ minWidth: 0 }}
                                >
                                  {/* Flechas arriba / abajo */}
                                  <Stack
                                    direction="column"
                                    spacing={-0.3}
                                    sx={{ flexShrink: 0 }}
                                  >
                                    <Tooltip title="Subir">
                                      <span>
                                        <IconButton
                                          size="small"
                                          disabled={index === 0}
                                          onClick={() => handleMoveUp(index)}
                                          sx={{ p: 0.1, color: "#64748b" }}
                                        >
                                          <KeyboardArrowUpIcon sx={{ fontSize: 15 }} />
                                        </IconButton>
                                      </span>
                                    </Tooltip>

                                    <Tooltip title="Bajar">
                                      <span>
                                        <IconButton
                                          size="small"
                                          disabled={index === elementosEditables.length - 1}
                                          onClick={() => handleMoveDown(index)}
                                          sx={{ p: 0.1, color: "#64748b" }}
                                        >
                                          <KeyboardArrowDownIcon sx={{ fontSize: 15 }} />
                                        </IconButton>
                                      </span>
                                    </Tooltip>
                                  </Stack>

                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "#94a3b8",
                                      fontWeight: 600,
                                      width: 14,
                                      textAlign: "center",
                                      flexShrink: 0,
                                    }}
                                  >
                                    {index + 1}
                                  </Typography>

                                  <Box
                                    sx={{
                                      width: 30,
                                      height: 30,
                                      borderRadius: 1.5,
                                      bgcolor: config.bgColor,
                                      color: config.color,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      flexShrink: 0,
                                    }}
                                  >
                                    <IconComponent sx={{ fontSize: 17 }} />
                                  </Box>

                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                      variant="body2"
                                      noWrap
                                      sx={{ fontWeight: 700, color: "#0f172a", lineHeight: 1.25 }}
                                    >
                                      {item.title}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      noWrap
                                      sx={{ color: "#64748b", display: "block", lineHeight: 1.25 }}
                                    >
                                      {item.typeLabel || config.defaultLabel}
                                      {item.formatLabel ? ` · ${item.formatLabel}` : ""}
                                    </Typography>
                                  </Box>
                                </Stack>

                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  sx={{ flexShrink: 0 }}
                                >
                                  <ElementStatusChip
                                    status={item.status}
                                    scheduledLabel={item.scheduledLabel}
                                  />

                                  <Tooltip title="Eliminar elemento">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleDeleteElemento(item.id)}
                                      sx={{
                                        color: "#64748b",
                                        p: 0.5,
                                        "&:hover": {
                                          color: "#ef4444",
                                          bgcolor: "#fef2f2",
                                        },
                                      }}
                                    >
                                      <DeleteOutlineOutlined sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </Box>

                              {/* Fila inferior del elemento: Tipo + Duración min + Estado + Fecha (si Programado) + Switch Obligatorio/Opcional */}
                              <Box
                                sx={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1.25,
                                  pl: { xs: 0, sm: 4.5 },
                                }}
                              >
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  flexWrap="wrap"
                                  useFlexGap
                                >
                                  <Select
                                    size="small"
                                    value={selectorValue}
                                    onChange={(e) => {
                                      const nextSelector = e.target
                                        .value as SelectorTipoElemento;
                                      const mappedType =
                                        mapSelectorToElementType(nextSelector);
                                      handleUpdateElemento(item.id, {
                                        selectorTipo: nextSelector,
                                        type: mappedType,
                                        typeLabel: ELEMENT_CONFIG[mappedType].defaultLabel,
                                      });
                                    }}
                                    sx={{
                                      minWidth: 112,
                                      borderRadius: "8px",
                                      fontSize: "0.8rem",
                                      "& .MuiSelect-select": { py: 0.65, px: 1.25 },
                                    }}
                                  >
                                    {TIPOS_ELEMENTO_SELECT.map((tipo) => (
                                      <MenuItem
                                        key={tipo}
                                        value={tipo}
                                        sx={{ fontSize: "0.82rem" }}
                                      >
                                        {tipo}
                                      </MenuItem>
                                    ))}
                                  </Select>

                                  <Stack direction="row" spacing={0.6} alignItems="center">
                                    <TextField
                                      size="small"
                                      type="number"
                                      value={item.durationMinutes}
                                      onChange={(e) =>
                                        handleUpdateElemento(item.id, {
                                          durationMinutes: Math.max(
                                            0,
                                            Number(e.target.value) || 0
                                          ),
                                        })
                                      }
                                      inputProps={{ min: 0 }}
                                      sx={{
                                        width: 62,
                                        "& .MuiOutlinedInput-root": {
                                          borderRadius: "8px",
                                          fontSize: "0.8rem",
                                        },
                                        "& .MuiOutlinedInput-input": {
                                          py: 0.65,
                                          px: 1,
                                          textAlign: "center",
                                        },
                                      }}
                                    />
                                    <Typography variant="caption" sx={{ color: "#64748b" }}>
                                      min
                                    </Typography>
                                  </Stack>

                                  <Select
                                    size="small"
                                    value={item.status}
                                    onChange={(e) =>
                                      handleUpdateElemento(item.id, {
                                        status: e.target.value as ElementStatus,
                                      })
                                    }
                                    sx={{
                                      minWidth: 118,
                                      borderRadius: "8px",
                                      fontSize: "0.8rem",
                                      "& .MuiSelect-select": { py: 0.65, px: 1.25 },
                                    }}
                                  >
                                    {ESTADOS_ELEMENTO_SELECT.map((st) => (
                                      <MenuItem
                                        key={st.value}
                                        value={st.value}
                                        sx={{ fontSize: "0.82rem" }}
                                      >
                                        {st.label}
                                      </MenuItem>
                                    ))}
                                  </Select>

                                  {item.status === "scheduled" && (
                                    <TextField
                                      size="small"
                                      type="date"
                                      value={item.scheduledDateInput || ""}
                                      onChange={(e) => {
                                        const nextDate = e.target.value;
                                        handleUpdateElemento(item.id, {
                                          scheduledDateInput: nextDate,
                                          scheduledLabel: formatShortDateFromInput(nextDate),
                                        });
                                      }}
                                      sx={{
                                        width: 142,
                                        "& .MuiOutlinedInput-root": {
                                          borderRadius: "8px",
                                          fontSize: "0.78rem",
                                        },
                                        "& .MuiOutlinedInput-input": {
                                          py: 0.6,
                                          px: 1,
                                        },
                                      }}
                                    />
                                  )}
                                </Stack>

                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <Switch
                                    size="small"
                                    checked={isMandatoryItem}
                                    onChange={(e) =>
                                      handleUpdateElemento(item.id, {
                                        isMandatory: e.target.checked,
                                      })
                                    }
                                    color="primary"
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      fontWeight: isMandatoryItem ? 700 : 500,
                                      color: isMandatoryItem ? "#2563eb" : "#64748b",
                                    }}
                                  >
                                    {isMandatoryItem ? "Obligatorio" : "Opcional"}
                                  </Typography>
                                </Stack>
                              </Box>
                            </Box>
                          );
                        })}

                        {/* Botón + Agregar elemento */}
                        <Button
                          variant="outlined"
                          startIcon={<AddIcon fontSize="small" />}
                          onClick={handleAddElemento}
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
                          Agregar elemento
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

export default EditarModulo;