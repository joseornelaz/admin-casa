import React, { useState, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Stack,
  Avatar,
  Paper,
  InputBase,
  Chip,
  IconButton,
  Collapse,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import CheckIcon from "@mui/icons-material/Check";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import type { RolUsuario } from "../../../types/Usuario.interface";

export interface ContextoAsignado {
  id: string | number;
  nombre: string;
  tipo: string;
  rol: RolUsuario;
}

export interface UsuarioPermisoItem {
  id: number;
  nombre: string;
  email: string;
  iniciales: string;
  avatarBg: string;
  avatarColor: string;
  contextos: ContextoAsignado[];
}

const ROLES_DISPONIBLES: RolUsuario[] = [
  "Administrador",
  "Coordinador",
  "Docente",
  "Asesor",
  "Tutor",
];

const INITIAL_USUARIOS_PERMISOS: UsuarioPermisoItem[] = [
  {
    id: 1,
    nombre: "Reyes Muñoz, Daniela",
    email: "d.reyes@casa.edu.mx",
    iniciales: "RM",
    avatarBg: "#EFF6FF",
    avatarColor: "#2563EB",
    contextos: [
      {
        id: "c1-1",
        nombre: "Grupo Educativo AGC",
        tipo: "Organización",
        rol: "Administrador",
      },
      {
        id: "c1-2",
        nombre: "Lic. en Administración de Empresas",
        tipo: "Ruta de Formación",
        rol: "Asesor",
      },
    ],
  },
  {
    id: 2,
    nombre: "Paredes Vidal, Hugo",
    email: "h.paredes@casa.edu.mx",
    iniciales: "PV",
    avatarBg: "#EFF6FF",
    avatarColor: "#2563EB",
    contextos: [
      {
        id: "c2-1",
        nombre: "Coordinación Académica",
        tipo: "Organización",
        rol: "Coordinador",
      },
    ],
  },
  {
    id: 3,
    nombre: "Soto Landeros, Fernanda",
    email: "f.soto@casa.edu.mx",
    iniciales: "SL",
    avatarBg: "#FFF7ED",
    avatarColor: "#EA580C",
    contextos: [
      {
        id: "c3-1",
        nombre: "Lic. en Contaduría y Finanzas",
        tipo: "Programa",
        rol: "Docente",
      },
      {
        id: "c3-2",
        nombre: "Lic. en Negocios Internacionales",
        tipo: "Programa",
        rol: "Tutor",
      },
    ],
  },
];

/** Estilos dinámicos para los chips de roles según diseño de la plataforma */
const getRolChipSx = (rol: string) => {
  switch (rol) {
    case "Administrador":
      return {
        backgroundColor: "#EFF6FF",
        color: "#2563EB",
        border: "1px solid #BFDBFE",
      };
    case "Coordinador":
      return {
        backgroundColor: "#FAF5FF",
        color: "#7C3AED",
        border: "1px solid #E9D5FF",
      };
    case "Docente":
      return {
        backgroundColor: "#ECFDF5",
        color: "#059669",
        border: "1px solid #A7F3D0",
      };
    case "Tutor":
      return {
        backgroundColor: "#FFFBEB",
        color: "#D97706",
        border: "1px solid #FDE68A",
      };
    case "Asesor":
    default:
      return {
        backgroundColor: "#F3F4F6",
        color: "#4B5563",
        border: "1px solid #E5E7EB",
      };
  }
};

export const UsuarioPermisos: React.FC = () => {
  const [usuarios, setUsuarios] = useState<UsuarioPermisoItem[]>(INITIAL_USUARIOS_PERMISOS);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Control de tarjetas expandidas (inicia con la primera expandida como en la imagen)
  const [expandedIds, setExpandedIds] = useState<number[]>([1]);

  // Estado del menú de opciones contextuales (...)
  const [menuAnchor, setMenuAnchor] = useState<{
    anchorEl: HTMLElement;
    userId: number;
    contextoId: string | number;
    rolActual: RolUsuario;
  } | null>(null);

  const toggleExpand = useCallback((userId: number) => {
    setExpandedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }, []);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    userId: number,
    contexto: ContextoAsignado
  ) => {
    event.stopPropagation();
    setMenuAnchor({
      anchorEl: event.currentTarget,
      userId,
      contextoId: contexto.id,
      rolActual: contexto.rol as RolUsuario,
    });
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
  };

  const handleCambiarRol = (nuevoRol: RolUsuario) => {
    if (!menuAnchor) return;
    const { userId, contextoId } = menuAnchor;

    setUsuarios((prev) =>
      prev.map((user) => {
        if (user.id !== userId) return user;
        return {
          ...user,
          contextos: user.contextos.map((ctx) =>
            ctx.id === contextoId ? { ...ctx, rol: nuevoRol } : ctx
          ),
        };
      })
    );
    handleCloseMenu();
  };

  const handleEliminarContexto = () => {
    if (!menuAnchor) return;
    const { userId, contextoId } = menuAnchor;

    setUsuarios((prev) =>
      prev.map((user) => {
        if (user.id !== userId) return user;
        return {
          ...user,
          contextos: user.contextos.filter((ctx) => ctx.id !== contextoId),
        };
      })
    );
    handleCloseMenu();
  };

  // Filtrado de usuarios según buscador
  const filteredUsuarios = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return usuarios;

    return usuarios.filter((user) => {
      const matchNombre = user.nombre.toLowerCase().includes(query);
      const matchEmail = user.email.toLowerCase().includes(query);
      const matchContexto = user.contextos.some(
        (c) =>
          c.nombre.toLowerCase().includes(query) ||
          c.tipo.toLowerCase().includes(query) ||
          c.rol.toLowerCase().includes(query)
      );
      return matchNombre || matchEmail || matchContexto;
    });
  }, [usuarios, searchTerm]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.8, width: "100%", py: 1 }}>
      {/* 1. Alerta informativa superior */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1.2,
          p: 1.6,
          borderRadius: "8px",
          backgroundColor: "background.default",
          border: "1px solid #E5E7EB",
          boxSizing: "border-box",
        }}
      >
        <InfoOutlinedIcon sx={{ fontSize: 18, color: "#6B7280", mt: 0.2, flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontSize: "0.82rem", color: "#4B5563", lineHeight: 1.5 }}>
          Los cambios de rol aquí se aplican de inmediato y afectan a toda la plataforma. Cada asignación es por{" "}
          <Box component="span" sx={{ fontWeight: 700, color: "#111827" }}>
            usuario × contexto × rol
          </Box>{" "}
          — un mismo usuario puede tener distintos roles en distintas organizaciones o programas.
        </Typography>
      </Box>

      {/* 2. Barra de búsqueda */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
          borderRadius: "10px",
          border: "1px solid #E5E7EB",
          px: 2,
          py: 0.9,
          transition: "all 0.2s ease",
          "&:focus-within": {
            borderColor: "#2563EB",
            boxShadow: "0 0 0 2px rgba(37, 99, 235, 0.1)",
          },
        }}
      >
        <SearchIcon sx={{ color: "#9CA3AF", fontSize: 20, mr: 1.2 }} />
        <InputBase
          placeholder="Buscar usuario..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          fullWidth
          sx={{
            fontSize: "0.88rem",
            color: "#111827",
            "& input::placeholder": {
              color: "#9CA3AF",
              opacity: 1,
            },
          }}
        />
      </Box>

      {/* 3. Lista de usuarios con asignaciones colapsables */}
      <Stack spacing={1.5}>
        {filteredUsuarios.map((user) => {
          const isExpanded = expandedIds.includes(user.id);
          const cantidadContextos = user.contextos.length;

          return (
            <Paper
              key={user.id}
              elevation={0}
              sx={{
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                backgroundColor: "#FFFFFF",
                overflow: "hidden",
                transition: "box-shadow 0.2s ease",
                "&:hover": {
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.04)",
                },
              }}
            >
              {/* Encabezado del usuario */}
              <Box
                onClick={() => toggleExpand(user.id)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  px: 2.5,
                  py: 1.6,
                  cursor: "pointer",
                  userSelect: "none",
                  transition: "background-color 0.15s ease",
                  "&:hover": {
                    backgroundColor: "background.default",
                  },
                }}
              >
                <Stack direction="row" spacing={1.8} alignItems="center">
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      backgroundColor: user.avatarBg,
                      color: user.avatarColor,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                    }}
                  >
                    {user.iniciales}
                  </Avatar>

                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.88rem",
                        color: "#111827",
                        lineHeight: 1.2,
                      }}
                    >
                      {user.nombre}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: "#6B7280", fontSize: "0.78rem", display: "block", mt: 0.2 }}
                    >
                      {user.email} · {cantidadContextos}{" "}
                      {cantidadContextos === 1 ? "contexto" : "contextos"}
                    </Typography>
                  </Box>
                </Stack>

                {/* Indicador de colapso */}
                {isExpanded ? (
                  <ExpandLessIcon sx={{ fontSize: 20, color: "#9CA3AF" }} />
                ) : (
                  <ChevronRightIcon sx={{ fontSize: 20, color: "#9CA3AF" }} />
                )}
              </Box>

              {/* Lista expandible de contextos y roles asignados */}
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Divider sx={{ borderColor: "#F3F4F6" }} />
                <Box sx={{ backgroundColor: "#FFFFFF" }}>
                  {cantidadContextos === 0 ? (
                    <Box sx={{ py: 2, px: 3 }}>
                      <Typography sx={{ color: "#9CA3AF", fontSize: "0.82rem", fontStyle: "italic" }}>
                        Sin contextos asignados actualmente.
                      </Typography>
                    </Box>
                  ) : (
                    user.contextos.map((ctx) => (
                      <Box
                        key={ctx.id}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          py: 1.4,
                          px: 3,
                          "&:not(:last-child)": {
                            borderBottom: "1px solid #F3F4F6",
                          },
                          "&:hover": {
                            backgroundColor: "#FAFAFA",
                          },
                        }}
                      >
                        {/* Nombre del contexto y tipo */}
                        <Typography sx={{ fontSize: "0.84rem", color: "#374151" }}>
                          {ctx.nombre}{" "}
                          <Box component="span" sx={{ color: "#6B7280" }}>
                            · {ctx.tipo}
                          </Box>
                        </Typography>

                        {/* Rol asignado (Pill) y botón de opciones */}
                        <Stack direction="row" spacing={1.2} alignItems="center">
                          <Chip
                            label={ctx.rol}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: "0.75rem",
                              height: "24px",
                              borderRadius: "16px",
                              ...getRolChipSx(ctx.rol),
                            }}
                          />

                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenMenu(e, user.id, ctx)}
                            sx={{
                              color: "#9CA3AF",
                              width: 26,
                              height: 26,
                              "&:hover": {
                                color: "#111827",
                                backgroundColor: "#F3F4F6",
                              },
                            }}
                          >
                            <MoreHorizIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Stack>
                      </Box>
                    ))
                  )}
                </Box>
              </Collapse>
            </Paper>
          );
        })}

        {filteredUsuarios.length === 0 && (
          <Box sx={{ p: 4, textAlign: "center", backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E5E7EB" }}>
            <Typography sx={{ color: "#6B7280", fontSize: "0.9rem" }}>
              No se encontraron usuarios que coincidan con "{searchTerm}".
            </Typography>
          </Box>
        )}
      </Stack>

      {/* Menú de acciones contextuales (...) para cambiar rol o eliminar contexto */}
      <Menu
        anchorEl={menuAnchor?.anchorEl}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "10px",
              minWidth: "190px",
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.08)",
              border: "1px solid #E5E7EB",
              py: 0.8,
            },
          },
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: "block",
            px: 1.6,
            py: 0.5,
            color: "#6B7280",
            fontSize: "0.68rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          CAMBIAR ROL
        </Typography>

        {ROLES_DISPONIBLES.map((rol) => {
          const isSelected = menuAnchor?.rolActual === rol;
          return (
            <MenuItem
              key={rol}
              onClick={() => handleCambiarRol(rol)}
              sx={{
                fontSize: "0.82rem",
                fontWeight: isSelected ? 600 : 400,
                color: isSelected ? "#2563EB" : "#374151",
                py: 0.7,
                px: 1.6,
              }}
            >
              <ListItemText primary={rol} primaryTypographyProps={{ fontSize: "0.82rem" }} />
              {isSelected && (
                <ListItemIcon sx={{ minWidth: "auto", color: "#2563EB" }}>
                  <CheckIcon sx={{ fontSize: 16 }} />
                </ListItemIcon>
              )}
            </MenuItem>
          );
        })}

        <Divider sx={{ my: 0.6, borderColor: "#F3F4F6" }} />

        <MenuItem
          onClick={handleEliminarContexto}
          sx={{
            fontSize: "0.82rem",
            color: "#EF4444",
            py: 0.7,
            px: 1.6,
            "&:hover": {
              backgroundColor: "#FEF2F2",
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 26, color: "#EF4444" }}>
            <DeleteOutlineIcon sx={{ fontSize: 16 }} />
          </ListItemIcon>
          <ListItemText
            primary="Remover contexto"
            primaryTypographyProps={{ fontSize: "0.82rem", color: "#EF4444", fontWeight: 500 }}
          />
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default UsuarioPermisos;
