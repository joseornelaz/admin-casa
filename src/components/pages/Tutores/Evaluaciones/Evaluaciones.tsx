import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Popover,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import FilterListIcon from "@mui/icons-material/FilterList";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import DownloadIcon from "@mui/icons-material/Download";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import { useMainPaddingEffect } from "../../../../context/MainLayoutContext";
import { TutorHeader } from "../components/TutorHeader";

type StatusTone = "late" | "warning" | "ok";
type SubmissionKind = "image" | "text" | "forum" | "pdf";

interface EvaluationItem {
  id: string;
  courseId: string;
  courseName: string;
  group: string;
  typeLabel: "Actividad" | "Foro";
  title: string;
  student: string;
  statusLabel: string;
  statusTone: StatusTone;
  consigna: string;
  kind: SubmissionKind;
  fileName?: string;
  fileCaption?: string;
  paragraphs?: string[];
  triggerQuestion?: string;
  forumReplies?: {
    author: string;
    roleLabel: string;
    isEvaluated?: boolean;
    content: string;
    attachmentName?: string;
  }[];
  pdfPages?: number;
}

interface CourseGroup {
  id: string;
  code: string;
  name: string;
  groupsCountLabel: string;
  lateLabel: string;
  badgeBg: string;
  badgeColor: string;
  items: EvaluationItem[];
}

const COURSES_DATA: CourseGroup[] = [
  {
    id: "di",
    code: "DI",
    name: "Diseño de Interfaces I",
    groupsCountLabel: "2 grupos",
    lateLabel: "2 tarde",
    badgeBg: "#e8f0fe",
    badgeColor: "#1d4ed8",
    items: [
      {
        id: "di-1",
        courseId: "di",
        courseName: "Diseño de Interfaces I",
        group: "IDS C2-A",
        typeLabel: "Actividad",
        title: "Actividad 3 · Wireframe de registro",
        student: "Ramírez Torres, Carlos",
        statusLabel: "Retrasada 2 h 24 min",
        statusTone: "late",
        consigna:
          "Sube el wireframe de baja fidelidad del registro de alumnos, en imagen PNG o JPG.",
        kind: "image",
        fileName: "wireframe-registro.png",
        fileCaption: "wireframe-registro.png · boceto a mano escaneado",
      },
      {
        id: "di-2",
        courseId: "di",
        courseName: "Diseño de Interfaces I",
        group: "IDS C2-A",
        typeLabel: "Actividad",
        title: "Actividad 2 · Jerarquía visual",
        student: "García López, María E.",
        statusLabel: "Vence en 2 h 30 min",
        statusTone: "warning",
        consigna:
          "Elige una app que uses a diario y explica en 300 palabras cómo guía la mirada: tamaño, contraste, color y orden.",
        kind: "text",
        paragraphs: [
          "Elegí la app de mi banco. Lo primero que veo es el saldo: es el texto más grande, está arriba y tiene mucho espacio alrededor.",
          "Después, el botón «Transferir» destaca por su color sólido; los demás botones son de contorno. Funciona porque la acción más común es la más visible.",
          "Lo que mejoraría: los movimientos recientes usan el mismo peso tipográfico que las fechas, así que cuesta distinguir los montos.",
        ],
      },
      {
        id: "di-3",
        courseId: "di",
        courseName: "Diseño de Interfaces I",
        group: "IDS C2-B",
        typeLabel: "Actividad",
        title: "Actividad 3 · Wireframe de registro",
        student: "Herrera Díaz, Andrés",
        statusLabel: "Retrasada 1 h 6 min",
        statusTone: "late",
        consigna:
          "Sube el wireframe de baja fidelidad del registro de alumnos, en imagen PNG o JPG.",
        kind: "image",
        fileName: "wireframe-andres.jpg",
        fileCaption: "wireframe-andres.jpg · boceto a mano escaneado",
      },
      {
        id: "di-4",
        courseId: "di",
        courseName: "Diseño de Interfaces I",
        group: "IDS C2-B",
        typeLabel: "Foro",
        title: "Foro 1 · ¿Qué hace accesible una interfaz?",
        student: "Alvarado Vega, Pablo",
        statusLabel: "Vence en 10 h",
        statusTone: "ok",
        consigna:
          "Comparte un ejemplo real de interfaz accesible y responde al menos a un compañero.",
        kind: "forum",
        triggerQuestion:
          "¿Qué hace que una interfaz sea accesible para todas las personas? Comparte un ejemplo real y explica por qué funciona.",
        forumReplies: [
          {
            author: "Torres Medina, Rosa",
            roleLabel: "Compañero",
            content:
              "El modo oscuro de mi celular me ayuda porque tengo sensibilidad a la luz. Creo que dar opciones es clave.",
          },
          {
            author: "Alvarado Vega, Pablo",
            roleLabel: "Participación evaluada",
            isEvaluated: true,
            content:
              "El sitio del SAT deja agrandar el texto sin que se rompa la página y todo se puede usar con teclado. Lo probé con lector de pantalla y lee bien los botones. Adjunto la captura.",
            attachmentName: "captura-sat-zoom.png",
          },
        ],
      },
      {
        id: "di-5",
        courseId: "di",
        courseName: "Diseño de Interfaces I",
        group: "IDS C2-B",
        typeLabel: "Actividad",
        title: "Actividad 4 · Reporte de usabilidad",
        student: "Mendoza Ortiz, Laura",
        statusLabel: "Vence en 15 h",
        statusTone: "ok",
        consigna:
          "Entrega en PDF el reporte de la prueba con 3 usuarios: tareas, hallazgos y prioridad.",
        kind: "pdf",
        fileName: "reporte-usabilidad.pdf",
        pdfPages: 4,
      },
    ],
  },
  {
    id: "so",
    code: "SO",
    name: "Sistemas Operativos I",
    groupsCountLabel: "1 grupo",
    lateLabel: "1 tarde",
    badgeBg: "#f1f5f9",
    badgeColor: "#475569",
    items: [
      {
        id: "so-1",
        courseId: "so",
        courseName: "Sistemas Operativos I",
        group: "IDS C3-A",
        typeLabel: "Actividad",
        title: "Actividad 1 · Planificación de procesos",
        student: "Sánchez Morales, Diego",
        statusLabel: "Retrasada 45 min",
        statusTone: "late",
        consigna:
          "Resuelve la tabla de planificación Round Robin (q=3) y adjunta el diagrama de Gantt.",
        kind: "text",
        paragraphs: [
          "Se ejecutaron los procesos P1, P2 y P3 con quantum de 3 ms. El tiempo promedio de espera obtenido fue de 4.6 ms.",
        ],
      },
      {
        id: "so-2",
        courseId: "so",
        courseName: "Sistemas Operativos I",
        group: "IDS C3-A",
        typeLabel: "Actividad",
        title: "Actividad 2 · Gestión de memoria",
        student: "Castillo Ruiz, Valeria",
        statusLabel: "Vence en 6 h",
        statusTone: "ok",
        consigna:
          "Entrega el análisis comparativo entre paginación y segmentación en formato PDF.",
        kind: "pdf",
        fileName: "gestion-memoria.pdf",
        pdfPages: 3,
      },
      {
        id: "so-3",
        courseId: "so",
        courseName: "Sistemas Operativos I",
        group: "IDS C3-A",
        typeLabel: "Foro",
        title: "Foro 2 · Concurrencia y semáforos",
        student: "Núñez Paredes, Sofía",
        statusLabel: "Vence en 18 h",
        statusTone: "ok",
        consigna:
          "Explica un caso práctico de condición de carrera y cómo evitarlo.",
        kind: "forum",
        triggerQuestion:
          "¿Cómo prevenir interbloqueos (deadlocks) en sistemas concurrentes?",
        forumReplies: [
          {
            author: "Núñez Paredes, Sofía",
            roleLabel: "Participación evaluada",
            isEvaluated: true,
            content:
              "Estableciendo un orden global de adquisición de recursos y utilizando timeouts en los bloqueos.",
          },
        ],
      },
    ],
  },
];

const statusColors: Record<StatusTone, { bg: string; color: string }> = {
  late: { bg: "#fee2e2", color: "#dc2626" },
  warning: { bg: "#fef3c7", color: "#b45309" },
  ok: { bg: "#dcfce7", color: "#15803d" },
};

const WireframePreview: React.FC<{ zoomed?: boolean; compact?: boolean }> = ({
  zoomed = false,
  compact = false,
}) => (
  <Box
    sx={{
      position: "relative",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      py: compact ? 2 : 3,
      transform: zoomed ? "scale(1.12)" : "scale(1)",
      transition: "transform 0.2s ease",
    }}
  >
    <Box
      sx={{
        width: compact ? 210 : 250,
        border: "1.5px solid #64748b",
        borderRadius: "16px",
        bgcolor: "#ffffff",
        p: compact ? 2 : 2.5,
        boxShadow: "0 1px 4px rgba(15, 23, 42, 0.05)",
      }}
    >
      <Stack spacing={1.2}>
        {[
          "Crea tu cuenta",
          "Nombre completo",
          "Correo",
          "Contraseña",
        ].map((label) => (
          <Box
            key={label}
            sx={{
              border: "1px solid #94a3b8",
              borderRadius: "6px",
              px: 1.2,
              py: 0.7,
              fontSize: "0.75rem",
              color: "#475569",
              bgcolor: "#f8fafc",
            }}
          >
            {label}
          </Box>
        ))}
        <Stack direction="row" spacing={1}>
          {["Programa", "Generación"].map((label) => (
            <Box
              key={label}
              sx={{
                flex: 1,
                border: "1px solid #94a3b8",
                borderRadius: "6px",
                px: 1,
                py: 0.7,
                fontSize: "0.72rem",
                color: "#475569",
                bgcolor: "#f8fafc",
              }}
            >
              {label}
            </Box>
          ))}
        </Stack>
        <Box
          sx={{
            mt: 0.5,
            border: "1px solid #94a3b8",
            borderRadius: "8px",
            py: 0.9,
            textAlign: "center",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#1e293b",
            bgcolor: "#e2e8f0",
          }}
        >
          Registrarme
        </Box>
      </Stack>
    </Box>

    <Box
      sx={{
        ml: 2,
        alignSelf: "flex-start",
        mt: 5,
        display: { xs: "none", sm: "flex" },
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <Typography
        sx={{
          color: "#dc2626",
          fontSize: "0.72rem",
          fontWeight: 600,
          mb: 0.5,
        }}
      >
        ¿validar aquí?
      </Typography>
      <Box
        component="svg"
        width="32"
        height="34"
        viewBox="0 0 32 34"
        fill="none"
      >
        <path
          d="M2 2 C18 4, 24 16, 18 30"
          stroke="#dc2626"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </Box>
    </Box>
  </Box>
);

export const Evaluaciones: React.FC = () => {
  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);
  
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({
    di: true,
    so: false,
  });
  const [selectedCourseId, setSelectedCourseId] = useState<string>("di");
  const [selectedItemId, setSelectedItemId] = useState<string>("di-1");
  const [viewMode, setViewMode] = useState<"dividida" | "completa">("dividida");
  const [showEvaluatePanel, setShowEvaluatePanel] = useState<boolean>(false);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [materiaFilter, setMateriaFilter] = useState<string>("all");
  const [grupoFilter, setGrupoFilter] = useState<string>("all");
  const [elementoFilter, setElementoFilter] = useState<string>("all");
  const [grades, setGrades] = useState<Record<string, { score: string; feedback: string }>>({});

  const activeFiltersCount = [materiaFilter, grupoFilter, elementoFilter].filter(
    (v) => v !== "all"
  ).length;

  const availableGroups = useMemo(() => {
    const groups = new Set<string>();
    COURSES_DATA.forEach((c) => {
      if (materiaFilter === "all" || c.id === materiaFilter) {
        c.items.forEach((i) => groups.add(i.group));
      }
    });
    return Array.from(groups);
  }, [materiaFilter]);

  const activeCourseIndex = COURSES_DATA.findIndex((c) => c.id === selectedCourseId);
  const activeCourse = COURSES_DATA[activeCourseIndex] ?? COURSES_DATA[0];
  const nextCourse = COURSES_DATA[activeCourseIndex + 1] ?? null;

  const filteredItems = useMemo(() => {
    return activeCourse.items.filter((item) => {
      if (materiaFilter !== "all" && item.courseId !== materiaFilter) return false;
      if (grupoFilter !== "all" && item.group !== grupoFilter) return false;
      if (elementoFilter !== "all" && item.typeLabel !== elementoFilter) return false;
      return true;
    });
  }, [activeCourse, materiaFilter, grupoFilter, elementoFilter]);

  const currentIndex = Math.max(
    0,
    filteredItems.findIndex((item) => item.id === selectedItemId)
  );
  const currentItem = filteredItems[currentIndex] ?? filteredItems[0];

  const handleSelectItem = (courseId: string, itemId: string) => {
    setSelectedCourseId(courseId);
    setSelectedItemId(itemId);
    setZoomed(false);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedItemId(filteredItems[currentIndex - 1].id);
      setZoomed(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredItems.length - 1) {
      setSelectedItemId(filteredItems[currentIndex + 1].id);
      setZoomed(false);
    }
  };

  const handleGoToNextCourse = () => {
    if (!nextCourse) return;
    setExpandedCourses((prev) => ({ ...prev, [nextCourse.id]: true }));
    setSelectedCourseId(nextCourse.id);
    if (nextCourse.items[0]) {
      setSelectedItemId(nextCourse.items[0].id);
    }
    setZoomed(false);
  };

  const currentGrade = currentItem
    ? grades[currentItem.id] ?? { score: "", feedback: "" }
    : { score: "", feedback: "" };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: "calc(100vh - 24px)",
        bgcolor: "#ffffff",
      }}
    >
      {/* Top Header */}
      <TutorHeader
        sectionTitle="Evaluaciones"
        onPrev={handlePrev}
        onNext={handleNext}
        disablePrev={currentIndex === 0}
        disableNext={currentIndex >= filteredItems.length - 1}
      />

      {/* Main Split Container */}
      <Box sx={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        {/* Left Sidebar */}
        {viewMode === "dividida" && (
          <Box
            sx={{
              width: { xs: "100%", md: 310 },
              flexShrink: 0,
              borderRight: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              bgcolor: "#ffffff",
            }}
          >
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                Elementos de evaluación
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
                8 por revisar · 3 retrasadas · revisar en 24 h
              </Typography>

              <Button
                variant="outlined"
                size="small"
                startIcon={<FilterListIcon />}
                onClick={(e) => setFilterAnchor(e.currentTarget)}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  borderColor: activeFiltersCount > 0 ? "#2563eb" : "#e2e8f0",
                  bgcolor: activeFiltersCount > 0 ? "#eff6ff" : "transparent",
                  color: activeFiltersCount > 0 ? "#2563eb" : "text.primary",
                }}
              >
                Filtrar{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
              </Button>
              <Popover
                anchorEl={filterAnchor}
                open={Boolean(filterAnchor)}
                onClose={() => setFilterAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1,
                      p: 2,
                      width: 280,
                      borderRadius: "14px",
                      boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)",
                      border: "1px solid #e2e8f0",
                    },
                  },
                }}
              >
                <Stack spacing={1.75}>
                  <Box>
                    <Typography variant="body2" fontWeight={600} mb={0.75}>
                      Materia
                    </Typography>
                    <Select
                      fullWidth
                      size="small"
                      value={materiaFilter}
                      onChange={(e) => {
                        setMateriaFilter(e.target.value);
                        setGrupoFilter("all");
                      }}
                      sx={{ borderRadius: "10px" }}
                    >
                      <MenuItem value="all">Todas las materias</MenuItem>
                      {COURSES_DATA.map((c) => (
                        <MenuItem key={c.id} value={c.id}>
                          {c.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Box>
                    <Typography variant="body2" fontWeight={600} mb={0.75}>
                      Grupo
                    </Typography>
                    <Select
                      fullWidth
                      size="small"
                      value={grupoFilter}
                      onChange={(e) => setGrupoFilter(e.target.value)}
                      sx={{ borderRadius: "10px" }}
                    >
                      <MenuItem value="all">Todos los grupos</MenuItem>
                      {availableGroups.map((g) => (
                        <MenuItem key={g} value={g}>
                          {g}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Box>
                    <Typography variant="body2" fontWeight={600} mb={0.75}>
                      Elemento
                    </Typography>
                    <Select
                      fullWidth
                      size="small"
                      value={elementoFilter}
                      onChange={(e) => setElementoFilter(e.target.value)}
                      sx={{ borderRadius: "10px" }}
                    >
                      <MenuItem value="all">Actividades y foros</MenuItem>
                      <MenuItem value="Actividad">Actividades</MenuItem>
                      <MenuItem value="Foro">Foros</MenuItem>
                    </Select>
                  </Box>

                  <Divider />

                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">
                      {activeFiltersCount === 0
                        ? "Sin filtros"
                        : `${activeFiltersCount} ${activeFiltersCount === 1 ? "filtro activo" : "filtros activos"}`}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      disabled={activeFiltersCount === 0}
                      onClick={() => {
                        setMateriaFilter("all");
                        setGrupoFilter("all");
                        setElementoFilter("all");
                      }}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        borderColor: "#e2e8f0",
                        color: "text.primary",
                      }}
                    >
                      Quitar filtros
                    </Button>
                  </Stack>
                </Stack>
              </Popover>
            </Box>

            <Divider />

            {/* Course Accordions */}
            <Box sx={{ p: 1.5 }}>
              <Stack spacing={1.5}>
                {COURSES_DATA.filter(
                  (course) => materiaFilter === "all" || course.id === materiaFilter
                ).map((course) => {
                  const isExpanded = Boolean(expandedCourses[course.id]);
                  const courseItems = course.items.filter((i) => {
                    if (grupoFilter !== "all" && i.group !== grupoFilter) return false;
                    if (elementoFilter !== "all" && i.typeLabel !== elementoFilter) return false;
                    return true;
                  });

                  return (
                    <Box key={course.id}>
                      <Box
                        onClick={() =>
                          setExpandedCourses((prev) => ({
                            ...prev,
                            [course.id]: !prev[course.id],
                          }))
                        }
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: 1,
                          borderRadius: "10px",
                          cursor: "pointer",
                          "&:hover": { bgcolor: "#f8fafc" },
                        }}
                      >
                        <Stack direction="row" spacing={1.2} alignItems="center">
                          <Box
                            sx={{
                              width: 34,
                              height: 34,
                              borderRadius: "8px",
                              bgcolor: course.badgeBg,
                              color: course.badgeColor,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: "0.78rem",
                            }}
                          >
                            {course.code}
                          </Box>
                          <Box>
                            <Typography variant="body2" fontWeight={700} lineHeight={1.2}>
                              {course.name}
                            </Typography>
                            <Stack direction="row" spacing={1}>
                              <Typography variant="caption" color="text.secondary">
                                {course.groupsCountLabel}
                              </Typography>
                              <Typography variant="caption" color="#dc2626" fontWeight={600}>
                                {course.lateLabel}
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Chip
                            label={courseItems.length}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              bgcolor: "#f1f5f9",
                            }}
                          />
                          {isExpanded ? (
                            <ExpandLessIcon fontSize="small" color="action" />
                          ) : (
                            <ExpandMoreIcon fontSize="small" color="action" />
                          )}
                        </Stack>
                      </Box>

                      <Collapse in={isExpanded}>
                        <Stack spacing={0.8} sx={{ mt: 0.8, pl: 1 }}>
                          {courseItems.map((item) => {
                            const isSelected = item.id === currentItem?.id;
                            const tone = statusColors[item.statusTone];

                            return (
                              <Box
                                key={item.id}
                                onClick={() => handleSelectItem(course.id, item.id)}
                                sx={{
                                  p: 1.2,
                                  borderRadius: "10px",
                                  cursor: "pointer",
                                  border: "1px solid",
                                  borderColor: isSelected ? "#bfdbfe" : "#e2e8f0",
                                  bgcolor: isSelected ? "#eff6ff" : "#ffffff",
                                  "&:hover": {
                                    bgcolor: isSelected ? "#eff6ff" : "#f8fafc",
                                  },
                                }}
                              >
                                <Stack direction="row" spacing={1} alignItems="center" mb={0.4}>
                                  <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    color="text.primary"
                                  >
                                    {item.group}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {item.typeLabel}
                                  </Typography>
                                </Stack>
                                <Typography
                                  variant="body2"
                                  fontWeight={600}
                                  noWrap
                                  sx={{ mb: 0.5 }}
                                >
                                  {item.title}
                                </Typography>
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                  spacing={1}
                                >
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    noWrap
                                    sx={{ maxWidth: 115 }}
                                  >
                                    {item.student}
                                  </Typography>
                                  <Box
                                    sx={{
                                      px: 0.8,
                                      py: 0.2,
                                      borderRadius: "6px",
                                      bgcolor: tone.bg,
                                      color: tone.color,
                                      fontSize: "0.68rem",
                                      fontWeight: 600,
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {item.statusLabel}
                                  </Box>
                                </Stack>
                              </Box>
                            );
                          })}
                        </Stack>
                      </Collapse>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          </Box>
        )}

        {/* Right Detail Panel */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
            bgcolor: "#ffffff",
          }}
        >
          {/* Detail Toolbar */}
          <Box
            sx={{
              px: 3,
              py: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <IconButton size="small" onClick={handlePrev} disabled={currentIndex === 0}>
                <ChevronLeftIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={handleNext}
                disabled={currentIndex >= filteredItems.length - 1}
              >
                <ChevronRightIcon fontSize="small" />
              </IconButton>

              {currentIndex === filteredItems.length - 1 && nextCourse && (
                <Button
                  size="small"
                  variant="outlined"
                  endIcon={<ArrowForwardIcon />}
                  onClick={handleGoToNextCourse}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    borderColor: "#bfdbfe",
                    bgcolor: "#eff6ff",
                    color: "#2563eb",
                    fontWeight: 600,
                  }}
                >
                  Pasar a {nextCourse.name}
                </Button>
              )}

              <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                {filteredItems.length > 0
                  ? `${currentIndex + 1} de ${filteredItems.length}`
                  : "0 de 0"}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Button
                variant="contained"
                size="small"
                startIcon={<FactCheckOutlinedIcon />}
                onClick={() => setShowEvaluatePanel((prev) => !prev)}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  bgcolor: "#0f172a",
                  "&:hover": { bgcolor: "#1e293b" },
                }}
              >
                Evaluar
              </Button>

              <ToggleButtonGroup
                size="small"
                exclusive
                value={viewMode}
                onChange={(_, val) => val && setViewMode(val)}
              >
                <ToggleButton value="dividida" sx={{ textTransform: "none", px: 1.5 }}>
                  Dividida
                </ToggleButton>
                <ToggleButton value="completa" sx={{ textTransform: "none", px: 1.5 }}>
                  Completa
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Box>

          {/* Detail Body */}
          {currentItem ? (
            <Box sx={{ p: 3, maxWidth: 920 }}>
              {/* Meta + Status */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
                mb={1}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={currentItem.typeLabel}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      bgcolor: "#f1f5f9",
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {currentItem.courseName} · {currentItem.group}
                  </Typography>
                </Stack>

                <Box
                  sx={{
                    px: 1.2,
                    py: 0.35,
                    borderRadius: "8px",
                    bgcolor: statusColors[currentItem.statusTone].bg,
                    color: statusColors[currentItem.statusTone].color,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {currentItem.statusLabel}
                </Box>
              </Stack>

              <Typography variant="h5" fontWeight={700} gutterBottom>
                {currentItem.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2.5}>
                Entregó{" "}
                <Typography component="span" variant="body2" fontWeight={700} color="text.primary">
                  {currentItem.student}
                </Typography>
              </Typography>

              {/* Consigna */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  mb: 2.5,
                  borderRadius: "10px",
                  bgcolor: "#f8fafc",
                  borderColor: "#e2e8f0",
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ letterSpacing: "0.6px", display: "block", mb: 0.5 }}
                >
                  CONSIGNA
                </Typography>
                <Typography variant="body2" color="text.primary">
                  {currentItem.consigna}
                </Typography>
              </Paper>

              {/* Submission Content by Kind */}
              {currentItem.kind === "image" && (
                <Box>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: "12px",
                      bgcolor: "#f8fafc",
                      borderColor: "#e2e8f0",
                      overflow: "hidden",
                    }}
                  >
                    <WireframePreview zoomed={zoomed} />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      textAlign="center"
                      mt={1}
                    >
                      {currentItem.fileCaption}
                    </Typography>
                  </Paper>

                  <Stack direction="row" spacing={1.5} alignItems="center" mt={2}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={zoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
                      onClick={() => setZoomed((prev) => !prev)}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        borderColor: "#e2e8f0",
                        color: "text.primary",
                      }}
                    >
                      {zoomed ? "Alejar" : "Acercar"}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<DownloadIcon />}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        borderColor: "#e2e8f0",
                        color: "text.primary",
                      }}
                    >
                      Descargar
                    </Button>
                    <Typography variant="caption" color="text.secondary">
                      {currentItem.fileName}
                    </Typography>
                  </Stack>
                </Box>
              )}

              {currentItem.kind === "text" && (
                <Stack spacing={2} sx={{ pt: 0.5 }}>
                  {currentItem.paragraphs?.map((p, idx) => (
                    <Typography key={idx} variant="body1" color="text.primary" lineHeight={1.65}>
                      {p}
                    </Typography>
                  ))}
                </Stack>
              )}

              {currentItem.kind === "forum" && (
                <Stack spacing={2}>
                  {currentItem.triggerQuestion && (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: "10px",
                        bgcolor: "#eff6ff",
                        borderColor: "#bfdbfe",
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="#1d4ed8"
                        sx={{ letterSpacing: "0.6px", display: "block", mb: 0.5 }}
                      >
                        PREGUNTA DETONADORA
                      </Typography>
                      <Typography variant="body2" color="text.primary">
                        {currentItem.triggerQuestion}
                      </Typography>
                    </Paper>
                  )}

                  {currentItem.forumReplies?.map((reply, idx) => (
                    <Paper
                      key={idx}
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: "10px",
                        borderColor: reply.isEvaluated ? "#2563eb" : "#e2e8f0",
                        borderWidth: reply.isEvaluated ? 1.5 : 1,
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={1}
                      >
                        <Typography variant="body2" fontWeight={700}>
                          {reply.author}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {reply.roleLabel}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.primary" mb={reply.attachmentName ? 2 : 0}>
                        {reply.content}
                      </Typography>

                      {reply.attachmentName && (
                        <Box>
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 1.5,
                              borderRadius: "10px",
                              bgcolor: "#f8fafc",
                              borderColor: "#e2e8f0",
                              maxWidth: 440,
                            }}
                          >
                            <WireframePreview compact />
                          </Paper>
                          <Stack direction="row" spacing={1.5} alignItems="center" mt={1.5}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<DownloadIcon />}
                              sx={{
                                textTransform: "none",
                                borderRadius: "8px",
                                borderColor: "#e2e8f0",
                                color: "text.primary",
                              }}
                            >
                              Descargar
                            </Button>
                            <Typography variant="caption" color="text.secondary">
                              {reply.attachmentName}
                            </Typography>
                          </Stack>
                        </Box>
                      )}
                    </Paper>
                  ))}
                </Stack>
              )}

              {currentItem.kind === "pdf" && (
                <Box>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 4,
                      borderRadius: "12px",
                      bgcolor: "#f1f5f9",
                      borderColor: "#e2e8f0",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Paper
                      elevation={1}
                      sx={{
                        width: "100%",
                        maxWidth: 480,
                        p: 4,
                        borderRadius: "6px",
                        bgcolor: "#ffffff",
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                        {currentItem.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" mb={3}>
                        {currentItem.student}
                      </Typography>
                      <Stack spacing={1.2}>
                        {[92, 96, 84, 90, 68].map((w, i) => (
                          <Box
                            key={i}
                            sx={{
                              height: 8,
                              width: `${w}%`,
                              borderRadius: 4,
                              bgcolor: "#e2e8f0",
                            }}
                          />
                        ))}
                        <Box sx={{ height: 12 }} />
                        <Box
                          sx={{
                            height: 10,
                            width: "40%",
                            borderRadius: 4,
                            bgcolor: "#cbd5e1",
                          }}
                        />
                        {[95, 88, 91, 74].map((w, i) => (
                          <Box
                            key={`b-${i}`}
                            sx={{
                              height: 8,
                              width: `${w}%`,
                              borderRadius: 4,
                              bgcolor: "#e2e8f0",
                            }}
                          />
                        ))}
                      </Stack>
                    </Paper>
                  </Paper>

                  <Stack direction="row" spacing={1.5} alignItems="center" mt={2}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<DownloadIcon />}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        bgcolor: "#0f172a",
                        "&:hover": { bgcolor: "#1e293b" },
                      }}
                    >
                      Descargar PDF
                    </Button>
                    <Typography variant="caption" color="text.secondary">
                      {currentItem.fileName} · página 1 de {currentItem.pdfPages ?? 1}
                    </Typography>
                  </Stack>
                </Box>
              )}

              {/* Quick Evaluation Panel */}
              <Collapse in={showEvaluatePanel}>
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 3,
                    p: 2.5,
                    borderRadius: "12px",
                    borderColor: "#bfdbfe",
                    bgcolor: "#f8fafc",
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                    Calificar entrega
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      label="Calificación (0 - 100)"
                      size="small"
                      type="number"
                      value={currentGrade.score}
                      onChange={(e) =>
                        setGrades((prev) => ({
                          ...prev,
                          [currentItem.id]: { ...currentGrade, score: e.target.value },
                        }))
                      }
                      sx={{ maxWidth: 220, bgcolor: "#ffffff" }}
                    />
                    <TextField
                      label="Retroalimentación para el alumno"
                      size="small"
                      multiline
                      rows={3}
                      value={currentGrade.feedback}
                      onChange={(e) =>
                        setGrades((prev) => ({
                          ...prev,
                          [currentItem.id]: { ...currentGrade, feedback: e.target.value },
                        }))
                      }
                      sx={{ bgcolor: "#ffffff" }}
                    />
                    <Stack direction="row" justifyContent="flex-end" spacing={1}>
                      <Button
                        size="small"
                        onClick={() => setShowEvaluatePanel(false)}
                        sx={{ textTransform: "none" }}
                      >
                        Cerrar
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => setShowEvaluatePanel(false)}
                        sx={{ textTransform: "none", bgcolor: "#0f172a" }}
                      >
                        Guardar evaluación
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              </Collapse>
            </Box>
          ) : (
            <Box sx={{ p: 4 }}>
              <Typography color="text.secondary">
                No hay elementos que coincidan con el filtro seleccionado.
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Evaluaciones;
