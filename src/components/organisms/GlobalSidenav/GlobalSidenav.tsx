import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Stack,
  Avatar,
  Collapse,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import HeadsetMicOutlinedIcon from "@mui/icons-material/HeadsetMicOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import SearchIcon from "@mui/icons-material/Search";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import ComputerOutlinedIcon from "@mui/icons-material/ComputerOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { AppRoutingPaths } from "@constants";
import { useAuth } from "../../../hooks";
import { CerrarSesionDialog } from "../../molecules/Dialogs/CerrarSesionDialog/CerrarSesionDialog";
import { GetPlanesEstudioTotalAlumnos } from "../../../services/PlanesEstudioService";
import type { ProgramaAcademico } from "../../../types/PlanesEstudio.interface";

interface GlobalSidenavProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const GlobalSidenav: React.FC<GlobalSidenavProps> = ({
  collapsed: externalCollapsed,
  onToggleCollapse,
}) => {
  const { logout, planEstudioSelected, setPlanEstudioSelected } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(false);
  const [academicoOpen, setAcademicoOpen] = useState<boolean>(true);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState<boolean>(false);

  // Estado para el menú desplegable de programas
  const [progMenuAnchor, setProgMenuAnchor] = useState<null | HTMLElement>(null);

  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  const { data: planesEstudioData } = GetPlanesEstudioTotalAlumnos();

  // Programas y programa activo derivados del espacio de trabajo seleccionado
  // (única fuente de verdad en el contexto) — sin estados locales ni efectos.
  const programasAcademicos = useMemo(() => {
    return planesEstudioData?.find((plan) => plan.id === planEstudioSelected?.id_empresa)?.programas ?? [];
  }, [planesEstudioData, planEstudioSelected]);

  const selectedProg = useMemo(() => {
    return programasAcademicos.find((prog) => prog.id === planEstudioSelected?.id_plan) ?? null;
  }, [programasAcademicos, planEstudioSelected]);

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  const handleOpenProgMenu = (event: React.MouseEvent<HTMLElement>) => {
    setProgMenuAnchor(event.currentTarget);
  };

  const handleSelectProg = (prog: ProgramaAcademico) => {
    if (!planEstudioSelected) {
      return;
    }

    setPlanEstudioSelected?.({
      ...planEstudioSelected,
      id_plan: prog.id,
      nombre_plan: prog.nombre,
    });

    setProgMenuAnchor(null);
  };

  const handleCambiarCuenta = () => {
    setProgMenuAnchor(null);
    navigate(AppRoutingPaths.SELECCION_ESPACIO);
  };

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    setIsLogoutDialogOpen(false);
    const savedTheme = localStorage.getItem("themeMode");
    await logout();
    localStorage.clear();
    if (savedTheme) localStorage.setItem("themeMode", savedTheme);
    navigate("/");
  };

  return (
    <Box
      sx={{
        width: isCollapsed ? "68px" : "250px",
        height: "100%",
        backgroundColor: "background.paper",
        color: "text.primary",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        px: isCollapsed ? 1 : 2,
        py: 2,
        boxSizing: "border-box",
        flexShrink: 0,
        borderRight: "1px solid",
        borderColor: "divider",
        userSelect: "none",
        position: "relative",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {/* Botón flotante para colapsar/expandir (Chevron) */}
      <IconButton
        onClick={handleToggle}
        size="small"
        sx={{
          position: "absolute",
          top: 14,
          right: -13,
          zIndex: 1200,
          backgroundColor: (theme) => (theme.palette.mode === "dark" ? "#1F2937" : "#FFFFFF"),
          color: "text.primary",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0px 2px 8px rgba(0, 0, 0, 0.4)"
              : "0px 2px 8px rgba(0, 0, 0, 0.12)",
          width: 26,
          height: 26,
          "&:hover": {
            backgroundColor: (theme) => (theme.palette.mode === "dark" ? "#374151" : "#F3F4F6"),
          },
        }}
      >
        {isCollapsed ? (
          <ChevronRightIcon sx={{ fontSize: 16 }} />
        ) : (
          <ChevronLeftIcon sx={{ fontSize: 16 }} />
        )}
      </IconButton>

      {/* SECCIÓN SUPERIOR: CARD DE CONTEXTO & LISTA DE MENÚS */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          pr: 0.5,
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255, 255, 255, 0.16) transparent",
          "&::-webkit-scrollbar": {
            width: "5px",
          },
          "&::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            borderRadius: "999px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.3)",
          },
        }}
      >
        {/* Active Program Card (Clic para desplegar menú) */}
        {isCollapsed ? (
          <Box sx={{ display: "flex", justifyContent: "center", mb: 2, mt: 0.5 }}>
            <Tooltip title={`${selectedProg?.nombre} - Programa activo`} placement="right">
              <Box
                onClick={handleOpenProgMenu}
                sx={{
                  width: 38,
                  height: 38,
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark" ? "#191B20" : "#F3F4F6",
                  color: "text.primary",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid",
                  borderColor: "divider",
                  cursor: "pointer",
                  "&:hover": { backgroundColor: "action.hover" },
                }}
              >
                {planEstudioSelected?.badgeText || ""}
              </Box>
            </Tooltip>
          </Box>
        ) : (
          <Box
            onClick={handleOpenProgMenu}
            sx={{
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "#191B20" : "#F3F4F6",
              borderRadius: "12px",
              p: 1.5,
              mb: 2,
              border: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              cursor: "pointer",
              transition: "all 0.15s ease",
              "&:hover": {
                backgroundColor: (theme) =>
                  theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)",
                borderColor: (theme) =>
                  theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.15)",
              },
            }}
          >
            <Box
              sx={{
                width: 26,
                height: 26,
                backgroundColor: (theme) => (theme.palette.mode === "dark" ? "#FFFFFF" : "#111315"),
                color: (theme) => (theme.palette.mode === "dark" ? "#111315" : "#FFFFFF"),
                fontWeight: 800,
                fontSize: "0.7rem",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {planEstudioSelected?.badgeText || ""}
            </Box>
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <Typography
                variant="body2"
                noWrap
                sx={{ fontWeight: 700, color: "text.primary", fontSize: "0.8rem", lineHeight: 1.2 }}
              >
                {selectedProg?.nombre}
              </Typography>
              <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 0.3 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#3B82F6" }} />
                <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.68rem" }}>
                  Programa activo
                </Typography>
              </Stack>
            </Box>

            <KeyboardArrowDownIcon sx={{ fontSize: 16, color: "text.secondary" }} />
          </Box>
        )}

        {/* MENÚ DESPLEGABLE DE PROGRAMAS */}
        <Menu
          anchorEl={progMenuAnchor}
          open={Boolean(progMenuAnchor)}
          onClose={() => setProgMenuAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
          slotProps={{
            paper: {
              sx: {
                backgroundColor: "background.paper",
                color: "text.primary",
                borderRadius: "14px",
                mt: 1,
                width: "250px",
                boxShadow: (theme) =>
                  theme.palette.mode === "dark"
                    ? "0px 10px 30px rgba(0, 0, 0, 0.5)"
                    : "0px 10px 30px rgba(0, 0, 0, 0.12)",
                border: "1px solid",
                borderColor: "divider",
                py: 1.2,
                px: 0.5,
              },
            },
          }}
        >
          {/* Header del menú */}
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "1px",
              px: 1.5,
              py: 0.5,
              display: "block",
              textTransform: "uppercase",
            }}
          >
            PROGRAMAS — {planEstudioSelected?.nombre_empresa ?? ""}
          </Typography>

          {/* Lista de programas */}
          <Stack spacing={0.4} sx={{ my: 0.5 }}>
            {programasAcademicos &&
              programasAcademicos.map((prog) => {
                const isSelected = selectedProg && selectedProg.id === prog.id;
                return (
                  <MenuItem
                    key={prog.id}
                    onClick={() => handleSelectProg(prog)}
                    sx={{
                      borderRadius: "8px",
                      mx: 0.8,
                      py: 1,
                      px: 1.2,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1.2,
                      backgroundColor: isSelected ? "action.selected" : "transparent",
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                  >
                    {/* Radio box indicator */}
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: "3px",
                        border: isSelected ? "none" : "1.5px solid",
                        borderColor: isSelected ? "transparent" : "text.secondary",
                        backgroundColor: (theme) =>
                          isSelected
                            ? theme.palette.mode === "dark"
                              ? "#FFFFFF"
                              : "#111827"
                            : "transparent",
                        mt: 0.3,
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isSelected && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: "1px",
                            backgroundColor: (theme) =>
                              theme.palette.mode === "dark" ? "#111827" : "#FFFFFF",
                          }}
                        />
                      )}
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.82rem",
                        fontWeight: isSelected ? 700 : 500,
                        color: "text.primary",
                        lineHeight: 1.3,
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      {prog.nombre}
                    </Typography>
                  </MenuItem>
                );
              })}
          </Stack>

          <Divider sx={{ borderColor: "divider", my: 1 }} />

          {/* Opción Cambiar Cuenta / Espacio */}
          <MenuItem
            onClick={handleCambiarCuenta}
            sx={{
              borderRadius: "8px",
              mx: 0.8,
              py: 0.8,
              px: 1.2,
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              color: "text.secondary",
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
            }}
          >
            <LogoutOutlinedIcon sx={{ fontSize: 18, transform: "rotate(180deg)" }} />
            <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
              Cambiar cuenta
            </Typography>
          </MenuItem>
        </Menu>

        {/* Separador cuando está colapsado */}
        {isCollapsed && <Box sx={{ height: "1px", backgroundColor: "divider", mb: 2, mx: 0.5 }} />}

        {/* Item Inicio */}
        <Tooltip title={isCollapsed ? "Inicio" : ""} placement="right">
          <Box
            onClick={() => navigate(AppRoutingPaths.HOME)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCollapsed ? "center" : "flex-start",
              gap: 1.5,
              px: isCollapsed ? 0 : 1.8,
              py: isCollapsed ? 1.2 : 1,
              borderRadius: "10px",
              cursor: "pointer",
              backgroundColor: (theme) =>
                isActive(AppRoutingPaths.HOME)
                  ? theme.palette.mode === "dark"
                    ? isCollapsed
                      ? "#2D3139"
                      : "#FFFFFF"
                    : isCollapsed
                      ? "#E5E7EB"
                      : "#111827"
                  : "transparent",
              color: (theme) =>
                isActive(AppRoutingPaths.HOME)
                  ? theme.palette.mode === "dark"
                    ? isCollapsed
                      ? "#FFFFFF"
                      : "#111827"
                    : isCollapsed
                      ? "#111827"
                      : "#FFFFFF"
                  : "text.secondary",
              mb: 2,
              transition: "all 0.15s ease",
              "&:hover": {
                backgroundColor: (theme) =>
                  isActive(AppRoutingPaths.HOME)
                    ? theme.palette.mode === "dark"
                      ? isCollapsed
                        ? "#374151"
                        : "#FFFFFF"
                      : isCollapsed
                        ? "#D1D5DB"
                        : "#111827"
                    : theme.palette.action.hover,
                color: (theme) =>
                  isActive(AppRoutingPaths.HOME)
                    ? theme.palette.mode === "dark"
                      ? isCollapsed
                        ? "#FFFFFF"
                        : "#111827"
                      : isCollapsed
                        ? "#111827"
                        : "#FFFFFF"
                    : "text.primary",
              },
            }}
          >
            <HomeOutlinedIcon sx={{ fontSize: isCollapsed ? 22 : 20 }} />
            {!isCollapsed && (
              <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.85rem" }}>
                Inicio
              </Typography>
            )}
          </Box>
        </Tooltip>

        {/* ================= GRUPO: ALUMNOS ================= */}
        {isCollapsed ? (
          <Box sx={{ height: "1px", backgroundColor: "divider", my: 1.5, mx: 0.5 }} />
        ) : (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              px: 1.8,
              mb: 0.8,
              display: "block",
            }}
          >
            ALUMNOS
          </Typography>
        )}

        <Stack spacing={0.4} sx={{ mb: 1 }}>
          {/* Consulta de Alumnos */}
          <Tooltip title={isCollapsed ? "Consulta de Alumnos" : ""} placement="right">
            <Box
              onClick={() => navigate(AppRoutingPaths.CONSULTA)}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isCollapsed ? "center" : "flex-start",
                gap: 1.5,
                px: isCollapsed ? 0 : 1.8,
                py: isCollapsed ? 1 : 0.8,
                borderRadius: "8px",
                cursor: "pointer",
                backgroundColor: (theme) =>
                  isActive(AppRoutingPaths.CONSULTA)
                    ? theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.08)"
                    : "transparent",
                color: isActive(AppRoutingPaths.CONSULTA) ? "text.primary" : "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                  color: "text.primary",
                },
              }}
            >
              <SearchIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
              {!isCollapsed && (
                <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                  Consulta de Alumnos
                </Typography>
              )}
            </Box>
          </Tooltip>

          {/* Alta Única */}
          <Tooltip title={isCollapsed ? "Alta Única" : ""} placement="right">
            <Box
              onClick={() => navigate(AppRoutingPaths.ALTA_UNICA)}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isCollapsed ? "center" : "flex-start",
                gap: 1.5,
                px: isCollapsed ? 0 : 1.8,
                py: isCollapsed ? 1 : 0.8,
                borderRadius: "8px",
                cursor: "pointer",
                backgroundColor: (theme) =>
                  isActive(AppRoutingPaths.ALTA_UNICA)
                    ? theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.08)"
                    : "transparent",
                color: isActive(AppRoutingPaths.ALTA_UNICA) ? "text.primary" : "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                  color: "text.primary",
                },
              }}
            >
              <PersonAddOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
              {!isCollapsed && (
                <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                  Alta Única
                </Typography>
              )}
            </Box>
          </Tooltip>
        </Stack>

        {/* ================= GRUPO: GESTIÓN ================= */}
        {isCollapsed ? (
          <Box sx={{ height: "1px", backgroundColor: "divider", my: 1.5, mx: 0.5 }} />
        ) : (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              px: 1.8,
              mb: 0.8,
              display: "block",
            }}
          >
            GESTIÓN
          </Typography>
        )}

        <Stack spacing={0.4} sx={{ mb: 1 }}>
          {/* Captura de Asesores */}
          <Tooltip title={isCollapsed ? "Captura de Asesores" : ""} placement="right">
            <Box
              onClick={() => navigate(AppRoutingPaths.CONSULTA)}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isCollapsed ? "center" : "flex-start",
                gap: 1.5,
                px: isCollapsed ? 0 : 1.8,
                py: isCollapsed ? 1 : 0.8,
                borderRadius: "8px",
                cursor: "pointer",
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                  color: "text.primary",
                },
              }}
            >
              <AssignmentIndOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
              {!isCollapsed && (
                <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                  Captura de Asesores
                </Typography>
              )}
            </Box>
          </Tooltip>

          {/* Reportes */}
          <Tooltip title={isCollapsed ? "Reportes" : ""} placement="right">
            <Box
              onClick={() => navigate(AppRoutingPaths.REPORTES)}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isCollapsed ? "center" : "flex-start",
                gap: 1.5,
                px: isCollapsed ? 0 : 1.8,
                py: isCollapsed ? 1 : 0.8,
                borderRadius: "8px",
                cursor: "pointer",
                backgroundColor: (theme) =>
                  isActive(AppRoutingPaths.REPORTES)
                    ? theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.08)"
                    : "transparent",
                color: isActive(AppRoutingPaths.REPORTES) ? "text.primary" : "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                  color: "text.primary",
                },
              }}
            >
              <BarChartOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
              {!isCollapsed && (
                <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                  Reportes
                </Typography>
              )}
            </Box>
          </Tooltip>
        </Stack>

        {/* ================= GRUPO: ACADÉMICO ================= */}
        {isCollapsed ? (
          <Box sx={{ height: "1px", backgroundColor: "divider", my: 1.5, mx: 0.5 }} />
        ) : (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              px: 1.8,
              mb: 0.8,
              display: "block",
            }}
          >
            ACADÉMICO
          </Typography>
        )}

        <Stack spacing={0.4} sx={{ mb: 1 }}>
          <Tooltip title={isCollapsed ? "Académico" : ""} placement="right">
            <Box
              onClick={() => (isCollapsed ? navigate(AppRoutingPaths.PERIODOS) : setAcademicoOpen(!academicoOpen))}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: isCollapsed ? "center" : "space-between",
                px: isCollapsed ? 0 : 1.8,
                py: isCollapsed ? 1 : 0.8,
                borderRadius: "8px",
                cursor: "pointer",
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                  color: "text.primary",
                },
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SchoolOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
                {!isCollapsed && (
                  <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    Académico
                  </Typography>
                )}
              </Stack>
              {!isCollapsed &&
                (academicoOpen ? (
                  <ExpandLessIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                ) : (
                  <ExpandMoreIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                ))}
            </Box>
          </Tooltip>

          {/* Sub-elementos cuando no está colapsado */}
          {!isCollapsed && (
            <Collapse in={academicoOpen} timeout="auto">
              <Stack spacing={0.3} sx={{ pl: 4, pt: 0.4 }}>
                <Typography
                  variant="body2"
                  onClick={() => navigate(AppRoutingPaths.PERIODOS)}
                  sx={{
                    fontSize: "0.78rem",
                    py: 0.5,
                    cursor: "pointer",
                    color: isActive(AppRoutingPaths.PERIODOS) ? "text.primary" : "text.secondary",
                    fontWeight: isActive(AppRoutingPaths.PERIODOS) ? 700 : 400,
                    "&:hover": { color: "text.primary" },
                  }}
                >
                  Periodos de inscripción
                </Typography>

                <Typography
                  variant="body2"
                  onClick={() => navigate(AppRoutingPaths.VIGENCIAS)}
                  sx={{
                    fontSize: "0.78rem",
                    py: 0.5,
                    cursor: "pointer",
                    color:
                      isActive(AppRoutingPaths.VIGENCIAS) || isActive(AppRoutingPaths.GRUPOS)
                        ? "text.primary"
                        : "text.secondary",
                    fontWeight: isActive(AppRoutingPaths.VIGENCIAS) ? 700 : 400,
                    "&:hover": { color: "text.primary" },
                  }}
                >
                  Grupos y vigencias
                </Typography>

                <Typography
                  variant="body2"
                  onClick={() => navigate(AppRoutingPaths.CURSOS)}
                  sx={{
                    fontSize: "0.78rem",
                    py: 0.5,
                    cursor: "pointer",
                    color: isActive(AppRoutingPaths.CURSOS) ? "text.primary" : "text.secondary",
                    fontWeight: isActive(AppRoutingPaths.CURSOS) ? 700 : 400,
                    "&:hover": { color: "text.primary" },
                  }}
                >
                  Cursos
                </Typography>
              </Stack>
            </Collapse>
          )}
        </Stack>

        {/* ================= OTROS GRUPOS ================= */}
        {isCollapsed && <Box sx={{ height: "1px", backgroundColor: "divider", my: 1.5, mx: 0.5 }} />}

        {/* Gestión Escolar */}
        <Tooltip title={isCollapsed ? "Gestión Escolar" : ""} placement="right">
          <Box
            onClick={() => navigate(AppRoutingPaths.GRUPOS)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCollapsed ? "center" : "flex-start",
              gap: 1.5,
              px: isCollapsed ? 0 : 1.8,
              py: isCollapsed ? 1 : 0.8,
              borderRadius: "8px",
              cursor: "pointer",
              color: "text.secondary",
              mb: 0.8,
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
            }}
          >
            <GroupOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
            {!isCollapsed && (
              <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                Gestión Escolar
              </Typography>
            )}
          </Box>
        </Tooltip>

        {/* Usuarios */}
        <Tooltip title={isCollapsed ? "Usuarios" : ""} placement="right">
          <Box
            onClick={() => navigate(AppRoutingPaths.USUARIOS)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCollapsed ? "center" : "flex-start",
              gap: 1.5,
              px: isCollapsed ? 0 : 1.8,
              py: isCollapsed ? 1 : 0.8,
              borderRadius: "8px",
              cursor: "pointer",
              color: "text.secondary",
              mb: 1.5,
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
            }}
          >
            <PeopleOutlineIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
            {!isCollapsed && (
              <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                Usuarios
              </Typography>
            )}
          </Box>
        </Tooltip>

        <Divider sx={{ my: 1.5 }} />

        {/* TUTORES */}
        {!isCollapsed && (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              px: 1.8,
              mb: 0.8,
              display: "block",
            }}
          >
            TUTORES
          </Typography>
        )}

        {[
          { label: "Inicio", icon: HomeOutlinedIcon, path: AppRoutingPaths.HOME },
          { label: "Evaluaciones", icon: AssignmentTurnedInOutlinedIcon, path: AppRoutingPaths.TUTORES_EVALUACIONES },
          { label: "Solicitudes", icon: HeadsetMicOutlinedIcon, path: AppRoutingPaths.SOLICITUDES },
          { label: "Mis grupos", icon: GroupsOutlinedIcon, path: AppRoutingPaths.HOME },
          { label: "Agenda", icon: CalendarTodayOutlinedIcon, path: AppRoutingPaths.HOME },
          { label: "Mi perfil público", icon: AccountCircleOutlinedIcon, path: AppRoutingPaths.HOME },
        ].map(({ label, icon: Icon, path }) => {
          const active = path !== AppRoutingPaths.HOME && isActive(path);
          return (
            <Tooltip key={label} title={isCollapsed ? label : ""} placement="right">
              <Box
                onClick={() => navigate(path)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: isCollapsed ? "center" : "flex-start",
                  gap: 1.5,
                  px: isCollapsed ? 0 : 1.8,
                  py: isCollapsed ? 1 : 0.8,
                  borderRadius: "8px",
                  cursor: "pointer",
                  backgroundColor: active ? "action.selected" : "transparent",
                  color: active ? "text.primary" : "text.secondary",
                  "&:hover": {
                    backgroundColor: "action.hover",
                    color: "text.primary",
                  },
                }}
              >
                <Icon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
                {!isCollapsed && (
                  <Typography
                    variant="body2"
                    sx={{ fontSize: "0.82rem", fontWeight: active ? 600 : 500 }}
                  >
                    {label}
                  </Typography>
                )}
              </Box>
            </Tooltip>
          );
        })}

        <Divider sx={{ my: 1.5 }} />

        {/* INSUMOS */}
        {!isCollapsed && (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              px: 1.8,
              mb: 0.8,
              display: "block",
            }}
          >
            INSUMOS
          </Typography>
        )}

        <Tooltip title={isCollapsed ? "Campus Digital" : ""} placement="right">
          <Box
            onClick={() => navigate(AppRoutingPaths.HOME)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCollapsed ? "center" : "flex-start",
              gap: 1.5,
              px: isCollapsed ? 0 : 1.8,
              py: isCollapsed ? 1 : 0.8,
              borderRadius: "8px",
              cursor: "pointer",
              color: "text.secondary",
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
            }}
          >
            <ComputerOutlinedIcon sx={{ fontSize: isCollapsed ? 20 : 18 }} />
            {!isCollapsed && (
              <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: 500 }}>
                Campus Digital
              </Typography>
            )}
          </Box>
        </Tooltip>
      </Box>

      {/* SECCIÓN INFERIOR: USER SESSION FOOTER */}
      <Box
        sx={{
          pt: 2,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: isCollapsed ? "center" : "space-between",
        }}
      >
        {isCollapsed ? (
          <Tooltip title="Ana Belén Ávila - Cerrar sesión" placement="right">
            <Avatar
              onClick={() => setIsLogoutDialogOpen(true)}
              sx={{
                width: 32,
                height: 32,
                backgroundColor: "#2563EB",
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              AA
            </Avatar>
          </Tooltip>
        ) : (
          <>
            <Stack direction="row" spacing={1.2} alignItems="center" sx={{ overflow: "hidden" }}>
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  backgroundColor: "#2563EB",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                }}
              >
                AA
              </Avatar>
              <Box sx={{ overflow: "hidden" }}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ fontWeight: 700, color: "text.primary", fontSize: "0.8rem", lineHeight: 1.2 }}
                >
                  Cerrar sesión
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ color: "text.secondary", fontSize: "0.7rem", display: "block" }}
                >
                  Ana Belén Ávila
                </Typography>
              </Box>
            </Stack>

            <IconButton
              size="small"
              onClick={() => setIsLogoutDialogOpen(true)}
              sx={{
                color: "text.secondary",
                "&:hover": { color: "text.primary", backgroundColor: "action.hover" },
              }}
            >
              <LogoutOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </>
        )}
      </Box>
      <CerrarSesionDialog
        isOpen={isLogoutDialogOpen}
        onClose={() => setIsLogoutDialogOpen(false)}
        onConfirm={handleLogout}
      />
    </Box>
  );
};

export default GlobalSidenav;
