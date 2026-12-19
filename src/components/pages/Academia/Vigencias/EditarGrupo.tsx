import React, { useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Checkbox,
  Collapse,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import AddIcon from "@mui/icons-material/Add";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useNavigate } from "react-router-dom";
import { useMainPaddingEffect } from "../../../../context/MainLayoutContext";
import { PromediarGrupoDialog } from "../../../../components/molecules/Dialogs/PromediarGrupoDialog/PromediarGrupoDialog";
import {
  AgregarClaseDialog,
  type NuevaClaseData,
} from "../../../../components/molecules/Dialogs/AgregarClaseDialog/AgregarClaseDialog";

interface RecursoAlumno {
  id: number;
  titulo: string;
  estado: "Completado" | "En curso" | "Pendiente";
  modulo: string;
}

interface AlumnoItem {
  id: number;
  nombre: string;
  matricula: string;
  correo: string;
  avance: number;
  calificacion: number;
  estado: "Activo" | "Atención";
  recursos?: RecursoAlumno[];
}

const defaultRecursosAlumno: RecursoAlumno[] = [
  { id: 1, titulo: "Lectura · Principios de interfaz", estado: "Completado", modulo: "M1" },
  { id: 2, titulo: "Video · Jerarquía visual", estado: "Completado", modulo: "M1" },
  { id: 3, titulo: "Actividad 1 · Wireframe", estado: "Completado", modulo: "M2" },
  { id: 4, titulo: "Foro · Accesibilidad", estado: "En curso", modulo: "M2" },
];

interface ClaseItem {
  id: number;
  tipo: "Masterclass" | "Taller" | "Sesión";
  estado: "Finalizada" | "Programada";
  titulo: string;
  enlace: string;
  fechaHora: string;
  zonaHoraria: string;
  tutor: string;
  ultimaModificacionPor: string;
  ultimaModificacionFecha: string;
}

const mockAlumnos: AlumnoItem[] = [
  {
    id: 1,
    nombre: "García López, María E.",
    matricula: "20250114",
    correo: "maria.garcia@umi.edu.mx",
    avance: 88,
    calificacion: 9.2,
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "Ramírez Torres, Carlos",
    matricula: "20250121",
    correo: "carlos.ramirez@umi.edu.mx",
    avance: 74,
    calificacion: 8.1,
    estado: "Activo",
  },
  {
    id: 3,
    nombre: "Mendoza Ortiz, Laura",
    matricula: "20250133",
    correo: "laura.mendoza@umi.edu.mx",
    avance: 52,
    calificacion: 6.8,
    estado: "Atención",
  },
  {
    id: 4,
    nombre: "Alvarado Vega, Pablo",
    matricula: "20250102",
    correo: "pablo.alvarado@umi.edu.mx",
    avance: 95,
    calificacion: 9.7,
    estado: "Activo",
  },
  {
    id: 5,
    nombre: "Sánchez Ruiz, Sofía",
    matricula: "20250145",
    correo: "sofia.sanchez@umi.edu.mx",
    avance: 61,
    calificacion: 7.4,
    estado: "Activo",
  },
  {
    id: 6,
    nombre: "Hernández Díaz, Luis",
    matricula: "20250158",
    correo: "luis.hernandez@umi.edu.mx",
    avance: 44,
    calificacion: 6.2,
    estado: "Atención",
  },
  {
    id: 7,
    nombre: "Castillo Morales, Ana",
    matricula: "20250164",
    correo: "ana.castillo@umi.edu.mx",
    avance: 79,
    calificacion: 8.4,
    estado: "Activo",
  },
  {
    id: 8,
    nombre: "Pérez Navarro, Diego",
    matricula: "20250177",
    correo: "diego.perez@umi.edu.mx",
    avance: 46,
    calificacion: 5.9,
    estado: "Atención",
  },
];

const mockClases: ClaseItem[] = [
  {
    id: 316,
    tipo: "Masterclass",
    estado: "Finalizada",
    titulo: "Sesión 1 · Fundamentos de interfaz",
    enlace: "academiagl-mx.zoom.us/j/89074716925",
    fechaHora: "18 jun 2026 · 3:00 p. m.",
    zonaHoraria: "Horario de Mazatlán",
    tutor: "Fátima Fernández de Lara Barrón",
    ultimaModificacionPor: "Ana Belén Ávila",
    ultimaModificacionFecha: "17 jun 2026, 6:20 p. m.",
  },
  {
    id: 317,
    tipo: "Taller",
    estado: "Finalizada",
    titulo: "Sesión 2 · Jerarquía visual",
    enlace: "academiagl-mx.zoom.us/j/89074716926",
    fechaHora: "25 jun 2026 · 3:00 p. m.",
    zonaHoraria: "Horario de Mazatlán",
    tutor: "Fátima Fernández de Lara Barrón",
    ultimaModificacionPor: "Cecilia Fornari",
    ultimaModificacionFecha: "24 jun 2026, 11:02 a. m. (enlace actualizado)",
  },
  {
    id: 318,
    tipo: "Sesión",
    estado: "Programada",
    titulo: "Sesión 3 · Prototipado interactivo",
    enlace: "academiagl-mx.zoom.us/j/89074716927",
    fechaHora: "2 jul 2026 · 3:00 p. m.",
    zonaHoraria: "Horario de Mazatlán",
    tutor: "Fátima Fernández de Lara Barrón",
    ultimaModificacionPor: "Ana Belén Ávila",
    ultimaModificacionFecha: "28 jun 2026, 9:40 a. m.",
  },
];

const EditarGrupo: React.FC = () => {
  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);
  const navigate = useNavigate();
  const [nombreGrupo, setNombreGrupo] = useState("Grupo Diseño Interfaces | Sep 2025");
  const [tutorNombre, setTutorNombre] = useState("Fátima Fernández de Lara Barrón");
  const [activeTab, setActiveTab] = useState<number>(0);
  const [selectedAlumnos, setSelectedAlumnos] = useState<number[]>([]);
  const [abiertoPromediar, setAbiertoPromediar] = useState<boolean>(false);
  const [abiertoAgregarClase, setAbiertoAgregarClase] = useState<boolean>(false);
  const [expandedAlumnoId, setExpandedAlumnoId] = useState<number | null>(null);
  const [clases, setClases] = useState<ClaseItem[]>(mockClases);

  const handleClose = () => {
    navigate(-1);
  };

  const handlePromediarGrupo = () => {
    setAbiertoPromediar(true);
  };

  const handlePromediarConfirmado = async () => {
    // TODO: conectar con servicio real de promedio del grupo
    await new Promise((resolve) => setTimeout(resolve, 800));
    setAbiertoPromediar(false);
  };

  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      setSelectedAlumnos(mockAlumnos.map((a) => a.id));
    } else {
      setSelectedAlumnos([]);
    }
  };

  const handleToggleAlumno = (id: number) => {
    setSelectedAlumnos((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const promedioCalculado = useMemo(() => {
    const list =
      selectedAlumnos.length > 0
        ? mockAlumnos.filter((a) => selectedAlumnos.includes(a.id))
        : mockAlumnos;
    if (list.length === 0) return "0.0";
    const sum = list.reduce((acc, item) => acc + item.calificacion, 0);
    return (sum / list.length).toFixed(1);
  }, [selectedAlumnos]);

  const avanceCalculado = useMemo(() => {
    const list =
      selectedAlumnos.length > 0
        ? mockAlumnos.filter((a) => selectedAlumnos.includes(a.id))
        : mockAlumnos;
    if (list.length === 0) return "0%";
    const sum = list.reduce((acc, item) => acc + item.avance, 0);
    return `${Math.round(sum / list.length)}%`;
  }, [selectedAlumnos]);

  const hasSelection = selectedAlumnos.length > 0;

  const atencionCount = useMemo(() => {
    const list = hasSelection
      ? mockAlumnos.filter((a) => selectedAlumnos.includes(a.id))
      : mockAlumnos;
    return list.filter((a) => a.estado === "Atención").length;
  }, [hasSelection, selectedAlumnos]);

  return (
    <>
    <Box sx={{ bgcolor: "#F8FAFC", minHeight: "100vh", pb: 5 }}>
      {/* Top Sticky Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: "#FFFFFF",
          color: "#111827",
          borderBottom: "1px solid #E5E7EB",
        }}
      >
        <Toolbar
          sx={{
            minHeight: 60,
            px: { xs: 2, sm: 3 },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                bgcolor: "#F3F4F6",
                color: "#374151",
                fontSize: "11px",
                fontWeight: 700,
                px: 1.25,
                py: 0.4,
                borderRadius: "6px",
                letterSpacing: "0.4px",
                flexShrink: 0,
              }}
            >
              GRUPO-0001
            </Box>

            <Typography
              variant="subtitle1"
              noWrap
              sx={{
                fontWeight: 700,
                color: "#111827",
                fontSize: "1rem",
              }}
            >
              {nombreGrupo}
            </Typography>

            <Box
              sx={{
                bgcolor: "#F0FDF4",
                color: "#16A34A",
                border: "1px solid #BBF7D0",
                fontSize: "11px",
                fontWeight: 700,
                px: 1.1,
                py: 0.25,
                borderRadius: "6px",
                flexShrink: 0,
              }}
            >
              ACTIVO
            </Box>
          </Stack>

          <IconButton
            onClick={handleClose}
            aria-label="Cerrar"
            size="small"
            sx={{
              width: 34,
              height: 34,
              borderRadius: "8px",
              border: "1px solid #E5E7EB",
              bgcolor: "#FFFFFF",
              color: "#4B5563",
              "&:hover": {
                bgcolor: "background.default",
                borderColor: "#D1D5DB",
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box sx={{ maxWidth: 960, mx: "auto", px: { xs: 2, sm: 3 }, pt: 3 }}>
        {/* Card 1: Datos del grupo */}
        <Paper
          elevation={0}
          sx={{
            bgcolor: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: "14px",
            p: { xs: 2.25, sm: 3 },
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2.5,
            }}
          >
            <Box>
              <Typography
                component="label"
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  color: "#4B5563",
                  mb: 0.75,
                  display: "block",
                }}
              >
                Nombre del grupo
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={nombreGrupo}
                onChange={(e) => setNombreGrupo(e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    fontSize: "0.9rem",
                  },
                }}
              />
            </Box>

            <Box>
              <Typography
                component="label"
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  color: "#4B5563",
                  mb: 0.75,
                  display: "block",
                }}
              >
                Tutor
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={tutorNombre}
                onChange={(e) => setTutorNombre(e.target.value)}
                helperText="tutor.interfaces1@umi.edu.mx"
                FormHelperTextProps={{
                  sx: { mx: 0, mt: 0.6, fontSize: "0.75rem", color: "#6B7280" },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    fontSize: "0.9rem",
                  },
                }}
              />
            </Box>
          </Box>

          <Divider sx={{ borderColor: "#F3F4F6", my: 2.25 }} />

          {/* 4-column Metadata */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6B7280",
                  letterSpacing: "0.4px",
                  mb: 0.5,
                }}
              >
                MATERIA
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 500, color: "#111827" }}>
                Diseño de Interfaces I
              </Typography>
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6B7280",
                  letterSpacing: "0.4px",
                  mb: 0.5,
                }}
              >
                PLAN DE ESTUDIOS
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 500, color: "#111827" }}>
                IDS Coppel
              </Typography>
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6B7280",
                  letterSpacing: "0.4px",
                  mb: 0.5,
                }}
              >
                CREADO POR
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 500, color: "#111827" }}>
                Administrador Cecilia Fornari
              </Typography>
              <Typography sx={{ fontSize: "0.75rem", color: "#6B7280", mt: 0.25 }}>
                12 ene 2026
              </Typography>
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6B7280",
                  letterSpacing: "0.4px",
                  mb: 0.5,
                }}
              >
                ÚLTIMA MODIFICACIÓN
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 500, color: "#111827" }}>
                Ana Belén Ávila
              </Typography>
              <Typography sx={{ fontSize: "0.75rem", color: "#6B7280", mt: 0.25 }}>
                30 jun 2026, 4:12 p. m.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
            <Button
              variant="contained"
              disableElevation
              startIcon={<SaveOutlinedIcon sx={{ fontSize: 17 }} />}
              sx={{
                textTransform: "none",
                bgcolor: "#111827",
                color: "#FFFFFF",
                borderRadius: "10px",
                fontWeight: 600,
                fontSize: "0.85rem",
                px: 2.25,
                py: 1,
                "&:hover": { bgcolor: "#1F2937" },
              }}
            >
              Guardar cambios
            </Button>
          </Box>
        </Paper>

        {/* 4 Metric Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: 2,
            mt: 2.5,
          }}
        >
          {[
            { label: "ALUMNOS ACTIVOS", value: "28" },
            {
              label: hasSelection ? "PROMEDIO DE LA SELECCIÓN" : "PROMEDIO DEL GRUPO",
              value: promedioCalculado,
            },
            {
              label: hasSelection ? "AVANCE DE LA SELECCIÓN" : "AVANCE GRUPAL",
              value: avanceCalculado,
            },
            { label: "CON ATENCIÓN O RIESGO", value: String(atencionCount) },
          ].map((metric) => (
            <Paper
              key={metric.label}
              elevation={0}
              sx={{
                bgcolor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                p: 2.25,
              }}
            >
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#6B7280",
                  letterSpacing: "0.4px",
                  mb: 1,
                }}
              >
                {metric.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: "1.65rem",
                  fontWeight: 700,
                  color: "#111827",
                  lineHeight: 1.1,
                }}
              >
                {metric.value}
              </Typography>
            </Paper>
          ))}
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: "1px solid #E5E7EB", mt: 2.5, mb: 2.5 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            sx={{
              minHeight: 42,
              "& .MuiTabs-indicator": {
                bgcolor: "#111827",
                height: 2,
              },
            }}
          >
            <Tab
              label="Alumnos (28)"
              sx={{
                textTransform: "none",
                fontWeight: activeTab === 0 ? 700 : 500,
                fontSize: "0.88rem",
                color: activeTab === 0 ? "#111827" : "#6B7280",
                minHeight: 42,
                px: 2,
                "&.Mui-selected": { color: "#111827" },
              }}
            />
            <Tab
              label={`Clases (${clases.length})`}
              sx={{
                textTransform: "none",
                fontWeight: activeTab === 1 ? 700 : 500,
                fontSize: "0.88rem",
                color: activeTab === 1 ? "#111827" : "#6B7280",
                minHeight: 42,
                px: 2,
                "&.Mui-selected": { color: "#111827" },
              }}
            />
          </Tabs>
        </Box>

        {/* TAB 0: ALUMNOS */}
        {activeTab === 0 && (
          <Paper
            elevation={0}
            sx={{
              bgcolor: "#FFFFFF",
              border: "1px solid #E5E7EB",
              borderRadius: "14px",
              overflow: "hidden",
            }}
          >
            {/* Toolbar */}
            <Box
              sx={{
                px: 2.5,
                py: 1.75,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
                borderBottom: "1px solid #F3F4F6",
              }}
            >
              <Typography sx={{ fontSize: "0.82rem", color: "#6B7280" }}>
                {hasSelection
                  ? `${selectedAlumnos.length} ${
                      selectedAlumnos.length === 1
                        ? "alumno seleccionado"
                        : "alumnos seleccionados"
                    } · promedio ${promedioCalculado}`
                  : `Mostrando ${mockAlumnos.length} de 28 alumnos · sin selección, el promedio es del grupo`}
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setSelectedAlumnos([])}
                  disabled={selectedAlumnos.length === 0}
                  sx={{
                    textTransform: "none",
                    borderColor: "#E5E7EB",
                    color: "#374151",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    px: 1.5,
                    bgcolor: "#FFFFFF",
                    "&:hover": { borderColor: "#D1D5DB", bgcolor: "background.default" },
                  }}
                >
                  Limpiar selección
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    textTransform: "none",
                    borderColor: "#E5E7EB",
                    color: "#374151",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    px: 1.5,
                    bgcolor: "#FFFFFF",
                    "&:hover": { borderColor: "#D1D5DB", bgcolor: "background.default" },
                  }}
                >
                  Descargar lista
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  disableElevation
                  startIcon={<CalculateOutlinedIcon sx={{ fontSize: 16 }} />}
                  onClick={handlePromediarGrupo}
                  sx={{
                    textTransform: "none",
                    bgcolor: "#111827",
                    color: "#FFFFFF",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    px: 1.75,
                    "&:hover": { bgcolor: "#1F2937" },
                  }}
                >
                  Promediar grupo
                </Button>
              </Stack>
            </Box>

            {/* Tabla de alumnos */}
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#FAFAFA" }}>
                    <TableCell padding="checkbox" sx={{ borderColor: "#F3F4F6" }}>
                      <Checkbox
                        size="small"
                        checked={
                          selectedAlumnos.length > 0 &&
                          selectedAlumnos.length === mockAlumnos.length
                        }
                        indeterminate={
                          selectedAlumnos.length > 0 &&
                          selectedAlumnos.length < mockAlumnos.length
                        }
                        onChange={(e) => handleToggleAll(e.target.checked)}
                        sx={{
                          color: "#D1D5DB",
                          "&.Mui-checked, &.MuiCheckbox-indeterminate": {
                            color: "#111827",
                          },
                        }}
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#6B7280",
                        borderColor: "#F3F4F6",
                      }}
                    >
                      ALUMNO
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#6B7280",
                        borderColor: "#F3F4F6",
                        width: 180,
                      }}
                    >
                      AVANCE
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#6B7280",
                        borderColor: "#F3F4F6",
                        width: 80,
                      }}
                    >
                      CAL.
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#6B7280",
                        borderColor: "#F3F4F6",
                        width: 110,
                      }}
                    >
                      ESTADO
                    </TableCell>
                    <TableCell sx={{ borderColor: "#F3F4F6", width: 48 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockAlumnos.map((alumno) => {
                    const isSelected = selectedAlumnos.includes(alumno.id);
                    const isExpanded = expandedAlumnoId === alumno.id;
                    const isAtencion = alumno.estado === "Atención";

                    return (
                      <React.Fragment key={alumno.id}>
                        <TableRow
                          hover
                          onClick={() =>
                            setExpandedAlumnoId(isExpanded ? null : alumno.id)
                          }
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setExpandedAlumnoId(isExpanded ? null : alumno.id);
                          }}
                          sx={{
                            cursor: "pointer",
                            "& td": { borderColor: "#F3F4F6", py: 1.25 },
                          }}
                        >
                          <TableCell
                            padding="checkbox"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Checkbox
                              size="small"
                              checked={isSelected}
                              onChange={() => handleToggleAlumno(alumno.id)}
                              sx={{
                                color: "#D1D5DB",
                                "&.Mui-checked": { color: "#111827" },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{ fontSize: "0.86rem", fontWeight: 500, color: "#111827" }}
                            >
                              {alumno.nombre}
                            </Typography>
                            <Typography sx={{ fontSize: "0.75rem", color: "#6B7280" }}>
                              {alumno.matricula}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1.25} alignItems="center">
                              <LinearProgress
                                variant="determinate"
                                value={alumno.avance}
                                sx={{
                                  flex: 1,
                                  height: 5,
                                  borderRadius: 3,
                                  bgcolor: "#E5E7EB",
                                  "& .MuiLinearProgress-bar": {
                                    bgcolor: "#374151",
                                    borderRadius: 3,
                                  },
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: "0.78rem",
                                  color: "#4B5563",
                                  minWidth: 32,
                                }}
                              >
                                {alumno.avance}%
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{ fontSize: "0.86rem", fontWeight: 700, color: "#111827" }}
                            >
                              {alumno.calificacion.toFixed(1)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box
                              component="span"
                              sx={{
                                display: "inline-block",
                                px: 1.1,
                                py: 0.25,
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 600,
                                bgcolor: isAtencion ? "#FEF3C7" : "#F0FDF4",
                                color: isAtencion ? "#D97706" : "#16A34A",
                                border: `1px solid ${isAtencion ? "#FDE68A" : "#BBF7D0"}`,
                              }}
                            >
                              {alumno.estado}
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedAlumnoId(isExpanded ? null : alumno.id);
                              }}
                              sx={{ color: "#6B7280" }}
                            >
                              {isExpanded ? (
                                <KeyboardArrowUpIcon fontSize="small" />
                              ) : (
                                <KeyboardArrowDownIcon fontSize="small" />
                              )}
                            </IconButton>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell colSpan={6} sx={{ p: 0, border: 0 }}>
                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                              <Box
                                sx={{
                                  px: { xs: 2.5, sm: 4 },
                                  py: 2,
                                  bgcolor: "#FAFAFA",
                                  borderBottom: "1px solid #F3F4F6",
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    mb: 1.25,
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: "0.86rem",
                                      fontWeight: 700,
                                      color: "#111827",
                                    }}
                                  >
                                    Recursos de la materia
                                  </Typography>
                                  <Button
                                    variant="outlined"
                                    size="small"
                                    endIcon={
                                      <ChevronRightOutlinedIcon sx={{ fontSize: 16 }} />
                                    }
                                    sx={{
                                      textTransform: "none",
                                      borderColor: "#E5E7EB",
                                      color: "#374151",
                                      bgcolor: "#FFFFFF",
                                      borderRadius: "8px",
                                      fontSize: "0.78rem",
                                      fontWeight: 500,
                                      px: 1.5,
                                      py: 0.4,
                                      "&:hover": {
                                        borderColor: "#D1D5DB",
                                        bgcolor: "background.default",
                                      },
                                    }}
                                  >
                                    Ver más
                                  </Button>
                                </Box>

                                <Box
                                  sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                                    columnGap: 4,
                                  }}
                                >
                                  {(alumno.recursos ?? defaultRecursosAlumno).map(
                                    (recurso) => {
                                      const statusColor =
                                        recurso.estado === "Completado"
                                          ? "#16A34A"
                                          : recurso.estado === "En curso"
                                          ? "#2563EB"
                                          : "#D97706";

                                      return (
                                        <Box
                                          key={recurso.id}
                                          sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            py: 1.15,
                                            borderBottom: "1px solid #E5E7EB",
                                            gap: 1.5,
                                          }}
                                        >
                                          <Typography
                                            sx={{
                                              fontSize: "0.82rem",
                                              color: "#4B5563",
                                            }}
                                          >
                                            {recurso.titulo}
                                          </Typography>
                                          <Stack
                                            direction="row"
                                            spacing={1}
                                            alignItems="center"
                                            sx={{ flexShrink: 0 }}
                                          >
                                            <Typography
                                              sx={{
                                                fontSize: "0.78rem",
                                                fontWeight: 600,
                                                color: statusColor,
                                              }}
                                            >
                                              {recurso.estado}
                                            </Typography>
                                            <Box
                                              sx={{
                                                bgcolor: "#F3F4F6",
                                                color: "#4B5563",
                                                fontSize: "11px",
                                                fontWeight: 700,
                                                px: 0.85,
                                                py: 0.2,
                                                borderRadius: "4px",
                                              }}
                                            >
                                              {recurso.modulo}
                                            </Box>
                                          </Stack>
                                        </Box>
                                      );
                                    }
                                  )}
                                </Box>
                              </Box>
                            </Collapse>
                          </TableCell>
                        </TableRow>
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Footer de la tabla */}
            <Box
              sx={{
                px: 2.5,
                py: 1.5,
                borderTop: "1px solid #F3F4F6",
                bgcolor: "#FFFFFF",
              }}
            >
              <Typography sx={{ fontSize: "0.78rem", color: "#6B7280" }}>
                Haz clic (o clic derecho) en un alumno para ver el estado de sus recursos. Marca varios para promediar solo esa selección.
              </Typography>
            </Box>
          </Paper>
        )}

        {/* TAB 1: CLASES */}
        {activeTab === 1 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Header de Clases */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#111827" }}>
                  Clases
                </Typography>
                <Typography sx={{ fontSize: "0.82rem", color: "#6B7280" }}>
                  Sesiones de este grupo. Si cambia un enlace, queda registrada la última modificación.
                </Typography>
              </Box>

              <Button
                variant="contained"
                disableElevation
                onClick={() => setAbiertoAgregarClase(true)}
                startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                sx={{
                  textTransform: "none",
                  bgcolor: "#111827",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  fontWeight: 600,
                  fontSize: "0.84rem",
                  px: 2,
                  py: 0.9,
                  "&:hover": { bgcolor: "#1F2937" },
                }}
              >
                Nueva clase
              </Button>
            </Box>

            {/* Lista de tarjetas de clase */}
            {clases.map((clase) => (
              <Paper
                key={clase.id}
                elevation={0}
                sx={{
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "14px",
                  p: 2.5,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        bgcolor: "#F3F4F6",
                        color: "#374151",
                        fontSize: "11px",
                        fontWeight: 700,
                        px: 1.1,
                        py: 0.3,
                        borderRadius: "6px",
                      }}
                    >
                      {clase.id}
                    </Box>
                    <Box
                      sx={{
                        bgcolor: "#EFF6FF",
                        color: "#2563EB",
                        fontSize: "11px",
                        fontWeight: 600,
                        px: 1.1,
                        py: 0.3,
                        borderRadius: "6px",
                      }}
                    >
                      {clase.tipo}
                    </Box>
                    <Box
                      sx={{
                        bgcolor: clase.estado === "Finalizada" ? "#F3F4F6" : "#F0FDF4",
                        color: clase.estado === "Finalizada" ? "#4B5563" : "#16A34A",
                        fontSize: "11px",
                        fontWeight: 600,
                        px: 1.1,
                        py: 0.3,
                        borderRadius: "6px",
                      }}
                    >
                      {clase.estado}
                    </Box>
                  </Stack>

                  <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                    <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, color: "#111827" }}>
                      {clase.fechaHora}
                    </Typography>
                    <Typography sx={{ fontSize: "0.75rem", color: "#6B7280" }}>
                      {clase.zonaHoraria}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "1rem",
                    color: "#111827",
                    mt: 1.25,
                    mb: 0.75,
                  }}
                >
                  {clase.titulo}
                </Typography>

                <Stack direction="row" spacing={0.75} alignItems="center">
                  <VideocamOutlinedIcon sx={{ fontSize: 16, color: "#2563EB" }} />
                  <Typography
                    component="a"
                    href={`https://${clase.enlace}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      fontSize: "0.84rem",
                      color: "#2563EB",
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    {clase.enlace}
                  </Typography>
                </Stack>

                <Divider sx={{ borderColor: "#F3F4F6", my: 1.75 }} />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <PersonOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} />
                      <Typography sx={{ fontSize: "0.8rem", color: "#6B7280" }}>
                        Tutor{" "}
                        <Box component="span" sx={{ color: "#111827", fontWeight: 500 }}>
                          {clase.tutor}
                        </Box>
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <EditOutlinedIcon sx={{ fontSize: 14, color: "#9CA3AF" }} />
                      <Typography sx={{ fontSize: "0.78rem", color: "#6B7280" }}>
                        Última modificación por{" "}
                        <Box component="span" sx={{ color: "#374151", fontWeight: 600 }}>
                          {clase.ultimaModificacionPor}
                        </Box>
                        {" · "}
                        {clase.ultimaModificacionFecha}
                      </Typography>
                    </Stack>
                  </Box>

                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
                    sx={{
                      textTransform: "none",
                      borderColor: "#E5E7EB",
                      color: "#374151",
                      borderRadius: "8px",
                      fontSize: "0.8rem",
                      fontWeight: 500,
                      px: 1.75,
                      py: 0.75,
                      bgcolor: "#FFFFFF",
                      "&:hover": { borderColor: "#D1D5DB", bgcolor: "background.default" },
                    }}
                  >
                    Descargar asistentes (correo)
                  </Button>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    </Box>

      <PromediarGrupoDialog
        isOpen={abiertoPromediar}
        alumnos={mockAlumnos.map((a) => ({
          id: a.id,
          nombre: a.nombre,
          calificacion: a.calificacion,
        }))}
        onClose={() => setAbiertoPromediar(false)}
        onPromediar={handlePromediarConfirmado}
      />

      <AgregarClaseDialog
        isOpen={abiertoAgregarClase}
        onClose={() => setAbiertoAgregarClase(false)}
        onSave={(data: NuevaClaseData) => {
          const tipoMapped: ClaseItem["tipo"] =
            data.tipoClase === "Masterclass" || data.tipoClase === "Taller"
              ? data.tipoClase
              : "Sesión";
          const nuevaClase: ClaseItem = {
            id: clases.length > 0 ? Math.max(...clases.map((c) => c.id)) + 1 : 1,
            tipo: tipoMapped,
            estado: "Programada",
            titulo: data.titulo || `${data.tipoClase} sin título`,
            enlace: data.linkTutoria,
            fechaHora: `${data.dia} ${data.mes.slice(0, 3).toLowerCase()} ${data.anio}, ${data.hora}:${data.minuto}`,
            zonaHoraria: "GMT-6",
            tutor: tutorNombre,
            ultimaModificacionPor: "Sistema",
            ultimaModificacionFecha: "Ahora",
          };
          setClases((prev) => [nuevaClase, ...prev]);
        }}
      />
    </>
  );
};

export default EditarGrupo;
