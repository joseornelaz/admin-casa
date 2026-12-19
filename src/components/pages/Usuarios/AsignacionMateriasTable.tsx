import React, { useState, useMemo, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  Typography,
} from "@mui/material";

import { ChipCustom } from "../../atoms/Chip/ChipCustom";
import { MenuDocentesDisponibles } from "./MenuDocentesDisponibles";

export interface MateriaAsignacionRow {
  id: number;
  materia: string;
  programa: string;
  cuatrimestre: string;
  docenteAsignado?: string | null;
}

interface FilterChipItem {
  id: string;
  label: string;
  hasDividerAfter?: boolean;
}

const FILTER_CHIPS: FilterChipItem[] = [
  { id: "programa", label: "Programa: todos" },
  { id: "cuatrimestre", label: "Cuatrimestre: todos", hasDividerAfter: true },
  { id: "sin-asignar", label: "Sin asignar" },
];

const INITIAL_ROWS: MateriaAsignacionRow[] = [
  {
    id: 1,
    materia: "Contabilidad Financiera",
    programa: "Lic. en Administración",
    cuatrimestre: "1° Cuatrimestre",
    docenteAsignado: "Soto Landeros, Fernanda",
  },
  {
    id: 2,
    materia: "Derecho Corporativo",
    programa: "Lic. en Derecho",
    cuatrimestre: "2° Cuatrimestre",
    docenteAsignado: "Molina Ortiz, Karla",
  },
  {
    id: 3,
    materia: "Estadística Descriptiva",
    programa: "Lic. en Negocios",
    cuatrimestre: "1° Cuatrimestre",
    docenteAsignado: null,
  },
  {
    id: 4,
    materia: "Microeconomía",
    programa: "Lic. en Economía",
    cuatrimestre: "3° Cuatrimestre",
    docenteAsignado: "Guerrero Tapia, Iván",
  },
  {
    id: 5,
    materia: "Administración de Proyectos",
    programa: "Lic. en Administración",
    cuatrimestre: "4° Cuatrimestre",
    docenteAsignado: null,
  },
];

const stylesHeaderCell = {
  color: "#6B7280",
  fontWeight: 700,
  fontSize: "0.7rem",
  letterSpacing: "0.5px",
};

export const AsignacionMateriasTable: React.FC = () => {
  // Lista reactiva de materias para permitir asignar / reasignar docentes
  const [rowsData, setRowsData] = useState<MateriaAsignacionRow[]>(INITIAL_ROWS);

  // Chips activos
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Estado del menú compartido (solo 1 instancia activa a nivel de tabla para máximo rendimiento)
  const [menuAnchor, setMenuAnchor] = useState<{
    anchorEl: HTMLElement;
    rowId: number;
  } | null>(null);

  // Alternar filtro de chips
  const handleToggleFilter = (filterId: string) => {
    setActiveFilters((prev) => {
      const isActivating = !prev.includes(filterId);
      console.log(`Filtro "${filterId}" ${isActivating ? "activado" : "desactivado"}`);

      return isActivating
        ? [...prev, filterId]
        : prev.filter((id) => id !== filterId);
    });
  };

  // Abrir menú de docentes anclado al botón de la fila seleccionada
  const handleOpenMenu = useCallback((anchorEl: HTMLElement, rowId: number) => {
    setMenuAnchor({ anchorEl, rowId });
  }, []);

  // Cerrar menú de docentes
  const handleCloseMenu = useCallback(() => {
    setMenuAnchor(null);
  }, []);

  // Asignar o reasignar docente a la materia
  const handleAsignarDocente = useCallback((rowId: number, nombreDocente: string) => {
    setRowsData((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, docenteAsignado: nombreDocente } : row
      )
    );
    console.log(`Docente "${nombreDocente}" asignado a la materia con ID ${rowId}`);
  }, []);

  // Filtrado reactivo según chips seleccionados
  const filteredRows = useMemo(() => {
    return rowsData.filter((row) => {
      if (activeFilters.includes("sin-asignar") && row.docenteAsignado) {
        return false;
      }
      return true;
    });
  }, [rowsData, activeFilters]);

  /**
   * Función para renderizar el botón de acción de cada fila.
   * Si la fila ya cuenta con docente, muestra "Reasignar".
   * Si no cuenta con docente, muestra "Asignar".
   */
  const renderBotonAccion = (row: MateriaAsignacionRow) => {
    const isAsignado = Boolean(row.docenteAsignado);

    return (
      <Button
        variant="outlined"
        size="small"
        onClick={(e) => handleOpenMenu(e.currentTarget, row.id)}
        sx={{
          background: "transparent",
          borderColor: "#E5E7EB",
          color: isAsignado ? "#374151" : "#2563EB",
          textTransform: "none",
          borderRadius: "8px",
          height: "32px",
          fontSize: "0.8rem",
          fontWeight: 500,
          px: 1.5,
          "&:hover": {
            backgroundColor: "background.default",
            borderColor: isAsignado ? "#D1D5DB" : "#1D4ED8",
            color: isAsignado ? "#111827" : "#1D4ED8",
          },
        }}
      >
        {isAsignado ? "Reasignar" : "Asignar"}
      </Button>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", py: 1 }}>
      {/* Barra de Filtros con Chips dinámicos */}
      <Box
        sx={{
          p: 1,
          borderRadius: "8px",
          border: "1px solid #EAEAEA",
          backgroundColor: "#FFFFFF",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        {FILTER_CHIPS.map((chip) => (
          <React.Fragment key={chip.id}>
            <ChipCustom
              label={chip.label}
              isActive={activeFilters.includes(chip.id)}
              onClick={() => handleToggleFilter(chip.id)}
            />
            {chip.hasDividerAfter && (
              <Box
                sx={{
                  height: "24px",
                  width: "1px",
                  backgroundColor: "#E5E5E0",
                  mx: 0.5,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>

      {/* Tabla de asignación */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <Table sx={{ minWidth: 900 }}>
          <TableHead sx={{ backgroundColor: "background.default" }}>
            <TableRow>
              <TableCell sx={{ ...stylesHeaderCell, pl: 3 }}>
                MATERIA
              </TableCell>
              <TableCell sx={{ ...stylesHeaderCell }}>
                PROGRAMA
              </TableCell>
              <TableCell sx={{ ...stylesHeaderCell }}>
                CUATRIMESTRE
              </TableCell>
              <TableCell sx={{ ...stylesHeaderCell }}>
                DOCENTE ASIGNADO
              </TableCell>
              <TableCell sx={{ ...stylesHeaderCell }} align="right">
                ACCIÓN
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredRows.map((row) => (
              <TableRow
                key={row.id}
                sx={{
                  transition: "background-color 0.15s ease",
                  "&:hover": { backgroundColor: "background.default" },
                }}
              >
                <TableCell sx={{ py: 1.5, pl: 3, fontWeight: 500, color: "#111827", fontSize: "0.85rem" }}>
                  {row.materia}
                </TableCell>
                <TableCell sx={{ py: 1.5, color: "#4B5563", fontSize: "0.85rem" }}>
                  {row.programa}
                </TableCell>
                <TableCell sx={{ py: 1.5, color: "#4B5563", fontSize: "0.85rem" }}>
                  {row.cuatrimestre}
                </TableCell>
                <TableCell sx={{ py: 1.5 }}>
                  {row.docenteAsignado ? (
                    <Typography sx={{ fontSize: "0.85rem", color: "#111827", fontWeight: 500 }}>
                      {row.docenteAsignado}
                    </Typography>
                  ) : (
                    <Typography sx={{ fontSize: "0.82rem", color: "#9CA3AF", fontStyle: "italic" }}>
                      Sin asignar
                    </Typography>
                  )}
                </TableCell>

                {/* Columna ACCIÓN */}
                <TableCell align="right" sx={{ py: 1.5, pr: 2 }}>
                  {renderBotonAccion(row)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/*
        PATRÓN FLYWEIGHT / MENÚ COMPARTIDO (OPTIMIZACIÓN DE RENDIMIENTO):
        Existe exactamente 1 única instancia del <Menu> para toda la tabla.
        Al hacer clic en cualquier fila, el menú se ancla al botón pulsado.
        Esto previene la creación de cientos de nodos DOM, backdrops y portales,
        garantizando 60fps de scroll y renderizado sin lentitud alguna.
      */}
      <MenuDocentesDisponibles
        anchorEl={menuAnchor?.anchorEl ?? null}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
        onSelectDocente={(nombreDocente) => {
          if (menuAnchor) {
            handleAsignarDocente(menuAnchor.rowId, nombreDocente);
          }
        }}
      />
    </Box>
  );
};

export default AsignacionMateriasTable;
