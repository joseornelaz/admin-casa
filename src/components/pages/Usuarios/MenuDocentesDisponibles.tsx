import React, { memo } from "react";
import { Menu, MenuItem, Typography, Divider } from "@mui/material";

export interface DocenteDisponible {
  id: string | number;
  nombre: string;
}

export const DOCENTES_DISPONIBLES_DEFAULT: DocenteDisponible[] = [
  { id: 1, nombre: "Soto Landeros, Fernanda" },
  { id: 2, nombre: "Molina Ortiz, Karla" },
  { id: 3, nombre: "Guerrero Tapia, Iván" },
];

interface MenuDocentesDisponiblesProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  onSelectDocente: (nombreDocente: string) => void;
  docentes?: DocenteDisponible[];
}

/**
 * Menú desplegable optimizado para asignación/reasignación de docentes.
 * Al ser un componente independiente y memoizado que se instancia una sola vez
 * a nivel de tabla, evita renderizar cientos de menús en el DOM garantizando
 * máxima fluidez incluso con miles de registros.
 */
export const MenuDocentesDisponibles: React.FC<MenuDocentesDisponiblesProps> = memo(({
  anchorEl,
  open,
  onClose,
  onSelectDocente,
  docentes = DOCENTES_DISPONIBLES_DEFAULT,
}) => {
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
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
            minWidth: "220px",
            boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.08)",
            border: "1px solid #E5E7EB",
            py: 1,
            px: 0.5,
          },
        },
      }}
    >
      <Typography
        variant="caption"
        sx={{
          display: "block",
          px: 1.5,
          py: 0.5,
          color: "#6B7280",
          fontSize: "0.68rem",
          fontWeight: 700,
          letterSpacing: "0.5px",
          textTransform: "uppercase",
        }}
      >
        DOCENTES DISPONIBLES
      </Typography>

      <Divider sx={{ my: 0.6, borderColor: "#F3F4F6" }} />

      {docentes.map((docente) => (
        <MenuItem
          key={docente.id}
          onClick={() => {
            onSelectDocente(docente.nombre);
            onClose();
          }}
          sx={{
            fontSize: "0.82rem",
            fontWeight: 500,
            color: "#374151",
            borderRadius: "6px",
            mx: 0.5,
            py: 0.9,
            px: 1.2,
            "&:hover": {
              backgroundColor: "background.default",
              color: "#111827",
            },
          }}
        >
          {docente.nombre}
        </MenuItem>
      ))}
    </Menu>
  );
});

MenuDocentesDisponibles.displayName = "MenuDocentesDisponibles";
export default MenuDocentesDisponibles;
