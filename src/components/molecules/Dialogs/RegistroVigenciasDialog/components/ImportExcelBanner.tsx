import React, { useState, type ChangeEvent, type DragEvent } from "react";
import { Box, Typography } from "@mui/material";
import CachedOutlinedIcon from "@mui/icons-material/CachedOutlined";
import { readSheet, type Row } from "read-excel-file/browser";

interface ImportExcelBannerProps {
  /** Callback que se ejecuta cuando el Excel se lee con éxito */
  onDataLoaded: (data: any[]) => void;
  /** Callback opcional si ocurre un error al leer el archivo */
  onError?: (error: Error) => void;
  /** Texto opcional para personalizar el banner */
  label?: string;
}

export const ImportExcelBanner: React.FC<ImportExcelBannerProps> = ({
  onDataLoaded,
  onError,
  label = "Importar desde Excel",
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const processFile = async (file: File) => {
    if (!file.name.endsWith(".xlsx")) {
      const err = new Error("Por favor selecciona un archivo válido con extensión .xlsx");
      if (onError) onError(err);
      return;
    }

    setLoading(true);
    try {
      const rows: Row[] = await readSheet(file);
      if (rows.length === 0) return;

      const headers = rows[0];
      const dataRows = rows.slice(1);
      const formattedData = dataRows.map((row) => {
        const obj: Record<string, any> = {};
        headers.forEach((header, index) => {
          const columnName = String(header ?? `col_${index}`);
          obj[columnName] = row[index];
        });
        return obj;
      });

      onDataLoaded(formattedData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Error al leer el archivo Excel");
      if (onError) onError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <Box
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        py: 1.5,
        px: 2,
        mb: 2.5,
        borderRadius: "12px",
        backgroundColor: isDragging ? "#F3F4F6" : "#F8F7F4",
        border: isDragging ? "1px dashed #9CA3AF" : "1px solid transparent",
        transition: "all 0.2s ease-in-out",
      }}
    >
      <Typography
        sx={{
          fontSize: "0.84rem",
          color: "#4B5563",
          lineHeight: 1.4,
        }}
      >
        ¿Ya la tienes en Excel? Carga esta vigencia desde un archivo.
      </Typography>

      <Box
        component="label"
        sx={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: 0.75,
          px: 1.75,
          py: 0.85,
          borderRadius: "8px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #E5E7EB",
          cursor: loading ? "wait" : "pointer",
          flexShrink: 0,
          transition: "all 0.15s ease",
          "&:hover": {
            backgroundColor: "background.default",
            borderColor: "#D1D5DB",
          },
        }}
      >
        <input
          type="file"
          accept=".xlsx"
          onChange={handleInputChange}
          disabled={loading}
          aria-label="Subir archivo Excel"
          style={{ display: "none" }}
        />

        <CachedOutlinedIcon
          sx={{
            fontSize: 16,
            color: "#4B5563",
            animation: loading ? "spin 1s linear infinite" : "none",
            "@keyframes spin": {
              "0%": { transform: "rotate(0deg)" },
              "100%": { transform: "rotate(360deg)" },
            },
          }}
        />
        <Typography
          sx={{
            color: "#111827",
            fontWeight: 500,
            fontSize: "0.82rem",
            whiteSpace: "nowrap",
            userSelect: "none",
          }}
        >
          {loading ? "Procesando..." : label}
        </Typography>
      </Box>
    </Box>
  );
};
