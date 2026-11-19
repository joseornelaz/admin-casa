import React, { useState } from "react";
import { useAuth } from "../../../hooks";
import {
  Box,
  Typography,
  Stack,
  Avatar,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Badge,
  Button,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { useNavigate } from "react-router-dom";
import { AppRoutingPaths } from "@constants";
import { GetPlanesEstudioTotalAlumnos } from "../../../services/PlanesEstudioService";
import type { EmpresaPlanesResponse } from "../../../types/PlanesEstudio.interface";
import { useThemeMode } from "../../../themes/theme";

export const GlobalHeader: React.FC = () => {
  const { logout, planEstudioSelected, setPlanEstudioSelected } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const [orgMenuAnchor, setOrgMenuAnchor] = useState<null | HTMLElement>(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);

  const { data: planesEstudioData } = GetPlanesEstudioTotalAlumnos();

  // La organización activa se deriva del espacio de trabajo seleccionado
  // (única fuente de verdad) — sin estados locales ni efectos que la reviertan.
  const selectedOrg = planEstudioSelected ?? null;

  const handleOpenOrgMenu = (event: React.MouseEvent<HTMLElement>) => {
    setOrgMenuAnchor(event.currentTarget);
  };

  const handleSelectOrg = (org: EmpresaPlanesResponse) => {
    // Conserva el programa elegido si existe en la nueva organización;
    // de lo contrario toma el primer programa disponible.
    const programaActual = org.programas?.find((programa) => programa.id === planEstudioSelected?.id_plan);
    const programaElegido = programaActual ?? org.programas?.[0];

    if (!programaElegido) {
      // Organización sin programas: no se puede seleccionar como espacio activo
      return;
    }

    setPlanEstudioSelected?.({
      id_plan: programaElegido.id,
      nombre_plan: programaElegido.nombre,
      id_empresa: org.id,
      nombre_empresa: org.nombre,
      badgeText: org.badgeText,
    });

    setOrgMenuAnchor(null);
  };

  const handleOpenUserMenu = () => {
    navigate(AppRoutingPaths.PERFIL);
  };

  const handleLogout = async () => {
    setUserMenuAnchor(null);
    const savedTheme = localStorage.getItem("themeMode");
    await logout();
    localStorage.clear();
    if (savedTheme) localStorage.setItem("themeMode", savedTheme);
    navigate("/");
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "56px",
        backgroundColor: "background.paper",
        color: "text.primary",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 2.5,
        boxSizing: "border-box",
        borderBottom: "1px solid",
        borderColor: "divider",
        zIndex: 1100,
      }}
    >
      {/* SECCIÓN IZQUIERDA: LOGO + ORGANIZACIÓN */}
      <Stack direction="row" spacing={2} alignItems="center">
        {/* Brand Badge */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ cursor: "pointer" }} onClick={() => navigate(AppRoutingPaths.HOME)}>
          <Box
            sx={{
              width: 28,
              height: 28,
              backgroundColor: (theme) => (theme.palette.mode === "dark" ? "#FFFFFF" : "#111315"),
              color: (theme) => (theme.palette.mode === "dark" ? "#111315" : "#FFFFFF"),
              fontWeight: 900,
              fontSize: "0.85rem",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            A
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "text.primary", fontSize: "0.95rem" }}>
            Admin Global
          </Typography>
        </Stack>

        {/* Separador vertical */}
        <Box sx={{ width: "1px", height: "20px", backgroundColor: "divider" }} />

        {/* Selector de Organización (Pill Dropdown) */}
        <Button
          onClick={handleOpenOrgMenu}
          startIcon={
            <Box
              sx={{
                minWidth: 30,
                height: 18,
                backgroundColor: (theme) =>
                  theme.palette.mode === "dark" ? "#FFFFFF" : "#1E293B",
                color: (theme) =>
                  theme.palette.mode === "dark" ? "#1E293B" : "#FFFFFF",
                fontSize: "0.6rem",
                fontWeight: 800,
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: "0 4px",
              }}
            >
              {selectedOrg?.badgeText}
            </Box>
          }
          endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 16, color: "text.secondary" }} />}
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.04)",
            color: "text.primary",
            textTransform: "none",
            fontWeight: 700,
            fontSize: "0.82rem",
            borderRadius: "8px",
            px: 1.5,
            py: 0.5,
            border: "1px solid",
            borderColor: "divider",
            "&:hover": {
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)",
            },
          }}
        >
          {selectedOrg?.nombre_empresa}
        </Button>

        {/* Menú Dropdown de Organizaciones */}
        <Menu
          anchorEl={orgMenuAnchor}
          open={Boolean(orgMenuAnchor)}
          onClose={() => setOrgMenuAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                backgroundColor: "background.paper",
                color: "text.primary",
                borderRadius: "10px",
                mt: 1,
                boxShadow: (theme) =>
                  theme.palette.mode === "dark"
                    ? "0px 8px 24px rgba(0,0,0,0.4)"
                    : "0px 8px 24px rgba(0,0,0,0.12)",
                border: "1px solid",
                borderColor: "divider",
              },
            },
          }}
        >
          {planesEstudioData?.map((org) => (
            <MenuItem
              key={org.id}
              onClick={() => handleSelectOrg(org)}
              sx={{
                fontSize: "0.85rem",
                fontWeight: 500,
                gap: 1.5,
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              <Box
                sx={{
                  minWidth: 30,
                  height: 20,
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark" ? "#FFFFFF" : "#1E293B",
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#1E293B" : "#FFFFFF",
                  fontSize: "0.65rem",
                  fontWeight: 600,
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  p: "0 4px",
                }}
              >
                {org.badgeText}
              </Box>
              {org.nombre}
            </MenuItem>
          ))}
        </Menu>
      </Stack>

      {/* SECCIÓN CENTRAL: BUSCADOR GLOBAL */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          backgroundColor: (theme) =>
            theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.04)",
          borderRadius: "10px",
          px: 1.5,
          py: 0.5,
          width: { md: "320px", lg: "420px" },
          border: "1px solid",
          borderColor: "divider",
          transition: "all 0.2s ease",
          "&:focus-within": {
            borderColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.2)",
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.06)",
          },
        }}
      >
        <SearchIcon sx={{ color: "text.secondary", fontSize: 18, mr: 1 }} />
        <InputBase
          placeholder="Buscar alumno, folio A1, módulo..."
          sx={{
            color: "text.primary",
            fontSize: "0.82rem",
            flex: 1,
            "& input::placeholder": {
              color: "text.secondary",
              opacity: 1,
            },
          }}
        />
        <Box
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)",
            color: "text.secondary",
            fontSize: "0.65rem",
            fontWeight: 700,
            px: 0.8,
            py: 0.2,
            borderRadius: "4px",
            userSelect: "none",
          }}
        >
          ⌘K
        </Box>
      </Box>

      {/* SECCIÓN DERECHA: ACCIONES & PERFIL DE USUARIO */}
      <Stack direction="row" spacing={1.5} alignItems="center">
        {/* Botón Recorrido */}
        <Button
          startIcon={<ExploreOutlinedIcon sx={{ fontSize: 16 }} />}
          sx={{
            color: "text.secondary",
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.04)",
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.78rem",
            borderRadius: "8px",
            px: 1.2,
            py: 0.4,
            "&:hover": {
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
              color: "text.primary",
            },
          }}
        >
          Recorrido
        </Button>

        {/* Botón Apariencia: LightMode / DarkMode */}
        <Tooltip
          title={mode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          arrow
          placement="bottom"
        >
          <IconButton
            size="small"
            onClick={toggleTheme}
            aria-label="Cambiar tema de color"
            sx={{
              color: "text.secondary",
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.04)",
              borderRadius: "8px",
              p: 0.8,
              "&:hover": {
                backgroundColor: (theme) =>
                  theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
                color: "text.primary",
              },
            }}
          >
            {mode === "dark" ? (
              <LightModeOutlinedIcon sx={{ fontSize: 18 }} />
            ) : (
              <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />
            )}
          </IconButton>
        </Tooltip>

        {/* Campana de Notificaciones */}
        <Tooltip title="Notificaciones" arrow placement="bottom">
          <IconButton
            size="small"
            sx={{
              color: "text.secondary",
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.04)",
              borderRadius: "8px",
              p: 0.8,
              "&:hover": {
                backgroundColor: (theme) =>
                  theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
                color: "text.primary",
              },
            }}
          >
            <Badge variant="dot" color="error" slotProps={{ badge: { sx: { backgroundColor: "#EF4444" } } }}>
              <NotificationsNoneIcon sx={{ fontSize: 18 }} />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Perfil de Usuario Dropdown */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          onClick={handleOpenUserMenu}
          sx={{
            cursor: "pointer",
            backgroundColor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.04)",
            borderRadius: "20px",
            pl: 0.5,
            pr: 1.2,
            py: 0.4,
            transition: "all 0.2s ease",
            "&:hover": {
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(0, 0, 0, 0.08)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 26,
              height: 26,
              backgroundColor: "#2563EB",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: "0.7rem",
            }}
          >
            AA
          </Avatar>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary", fontSize: "0.8rem" }}>
            Ana Belén Ávila
          </Typography>
          <KeyboardArrowDownIcon sx={{ fontSize: 14, color: "text.secondary" }} />
        </Stack>

        {/* Menú de Perfil */}
        <Menu
          anchorEl={userMenuAnchor}
          open={Boolean(userMenuAnchor)}
          onClose={() => setUserMenuAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                backgroundColor: "background.paper",
                color: "text.primary",
                borderRadius: "10px",
                mt: 1,
                minWidth: "160px",
                boxShadow: (theme) =>
                  theme.palette.mode === "dark"
                    ? "0px 8px 24px rgba(0,0,0,0.4)"
                    : "0px 8px 24px rgba(0,0,0,0.12)",
                border: "1px solid",
                borderColor: "divider",
              },
            },
          }}
        >
          <MenuItem
            onClick={() => {
              setUserMenuAnchor(null);
              navigate(AppRoutingPaths.SELECCION_ESPACIO);
            }}
            sx={{ fontSize: "0.85rem", fontWeight: 600, "&:hover": { backgroundColor: "action.hover" } }}
          >
            Cambiar espacio
          </MenuItem>
          <MenuItem
            onClick={handleLogout}
            sx={{ fontSize: "0.85rem", fontWeight: 600, color: "#F87171", "&:hover": { backgroundColor: "action.hover" } }}
          >
            Cerrar sesión
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
};

export default GlobalHeader;
