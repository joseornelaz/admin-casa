import React, { useState, type ChangeEvent, type DragEvent } from 'react';
import { readSheet, type Row } from 'read-excel-file/browser'; // 👈 Importamos readSheet

export interface ExcelReaderProps {
  /** Función callback que se ejecuta cuando el archivo se lee exitosamente */
  onDataLoaded: (data: Row[]) => void;
  /** Función opcional para manejar errores de lectura */
  onError?: (error: Error) => void;
  /** Texto opcional para personalizar el mensaje de la zona de carga */
  label?: string;
  /** Clases CSS opcionales para personalizar el contenedor principal */
  className?: string;
}

export const ExcelReader: React.FC<ExcelReaderProps> = ({
  onDataLoaded,
  onError,
  label = 'Arrastra tu archivo Excel aquí o haz clic para seleccionar',
  className = '',
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx')) {
      const err = new Error('Por favor selecciona un archivo válido con extensión .xlsx');
      if (onError) onError(err);
      return;
    }

    setLoading(true);
    try {
      // readSheet lee la primera hoja por defecto y devuelve directamente Row[]
      const rows: Row[] = await readSheet(file);
      onDataLoaded(rows);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error al leer el archivo Excel');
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
    <div
      className={`excel-dropzone ${isDragging ? 'dragging' : ''} ${className}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${isDragging ? '#2563eb' : '#cbd5e1'}`,
        borderRadius: '8px',
        padding: '24px',
        textAlign: 'center',
        backgroundColor: isDragging ? '#eff6ff' : '#f8fafc',
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        position: 'relative',
      }}
    >
      <input
        type="file"
        accept=".xlsx"
        onChange={handleInputChange}
        disabled={loading}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: 'pointer',
        }}
      />
      {loading ? (
        <p style={{ margin: 0, color: '#2563eb', fontWeight: 500 }}>
          Procesando archivo...
        </p>
      ) : (
        <p style={{ margin: 0, color: '#475569', fontWeight: 500 }}>
          {label}
        </p>
      )}
    </div>
  );
};