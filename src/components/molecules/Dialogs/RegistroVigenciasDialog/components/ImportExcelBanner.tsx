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
      
      if (rows.length === 0) {
        return;
      }

      // 1. La primera fila contiene los nombres de las columnas
      const headers = rows[0];

      // 2. Las filas restantes contienen los datos
      const dataRows = rows.slice(1);

      // 3. Transformar cada fila en un objeto clave-valor usando las cabeceras
      const formattedData = dataRows.map((row) => {
        const obj: Record<string, any> = {};
        headers.forEach((header, index) => {
          // Aseguramos que la cabecera sea un string válido como clave
          const columnName = String(header ?? `col_${index}`);
          obj[columnName] = row[index];
        });
        return obj;
      });

      // console.log("Datos importados desde Excel:", formattedData);

      // Devolvemos el array ya transformado con los nombres de las columnas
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

  // Manejadores de Drag & Drop opcionales para el banner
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
        position: "relative", // Vital para que el input file se posicione encima
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.25,
        py: 1.4,
        px: 2,
        mb: 2.5,
        borderRadius: "10px",
        border: `1.5px dashed ${isDragging ? "#16A34A" : "#86EFAC"}`,
        backgroundColor: isDragging || loading ? "#F0FDF4" : "#FAFDFB",
        cursor: "pointer",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          backgroundColor: "#F0FDF4",
          borderColor: "#22C55E",
          boxShadow: "0 2px 6px rgba(34, 197, 94, 0.08)",
        },
        "&:focus-within": {
          outline: "2px solid #22C55E",
          outlineOffset: "2px",
        },
      }}
    >
      {/* Input de archivo invisible que cubre todo el banner para hacer clic o soltar */}
      <input
        type="file"
        accept=".xlsx"
        onChange={handleInputChange}
        disabled={loading}
        aria-label="Subir archivo Excel"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "pointer",
        }}
      />

      <CachedOutlinedIcon
        sx={{
          fontSize: 20,
          color: "#16A34A",
          animation: loading ? "spin 1s linear infinite" : "none",
          "@keyframes spin": {
            "0%": { transform: "rotate(0deg)" },
            "100%": { transform: "rotate(360deg)" },
          },
        }}
      />
      <Typography
        sx={{
          color: "#16A34A",
          fontWeight: 600,
          fontSize: "0.9rem",
          letterSpacing: "0.2px",
          userSelect: "none",
        }}
      >
        {loading ? "Procesando archivo..." : label}
      </Typography>
    </Box>
  );
};