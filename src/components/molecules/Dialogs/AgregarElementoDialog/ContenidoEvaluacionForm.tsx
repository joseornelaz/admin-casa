import React, { useEffect, useState } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Switch from "@mui/material/Switch";
import MenuItem from "@mui/material/MenuItem";

import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { Controller, useForm } from "react-hook-form";
import type { RecursosResponse } from '../../../../types/Cursos.interface';
import { useTheme } from '@mui/material/styles';

export type FormEstado = 'publicado' | 'programado' | 'borrador';

export type ContenidoEvaluacionFormValues = {
  titulo: string;
  tipo_material: string;
  duracion_minutos: number | string;
  estado: FormEstado;
  obligatorio: boolean;
  file: File | null;
};

export type ContenidoEvaluacionFormProps = {
  onClose: () => void;
  onBack: () => void;
  onSubmit?: (data: ContenidoEvaluacionFormValues) => void;
  isEditMode?: boolean;
  recursoData?: RecursosResponse;
};

const ESTADOS_CONFIG: Array<{
  id: FormEstado;
  label: string;
  dotColor: string;
  helperText: string;
}> = [
  {
    id: 'publicado',
    label: 'Publicado',
    dotColor: '#22C55E',
    helperText: 'Visible para todos los alumnos en el Campus Digital.',
  },
  {
    id: 'programado',
    label: 'Programado',
    dotColor: '#3B82F6',
    helperText: 'Se publicará automáticamente según la fecha programada.',
  },
  {
    id: 'borrador',
    label: 'Borrador',
    dotColor: '#9CA3AF',
    helperText: 'Solo lo ve el equipo académico; no aparece en el Campus Digital.',
  },
];

const TIPOS_ELEMENTO = [
  'Lectura',
  'Video',
  'PDF',
  'SCORM',
  'Presentación',
  'Audio',
  'Otro',
];

export const ContenidoEvaluacionForm: React.FC<ContenidoEvaluacionFormProps> = ({
  onClose,
  onBack,
  onSubmit,
  recursoData,
  isEditMode = false,
}) => {
  const theme = useTheme();
  const errorColor = theme.palette.error.main;
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ContenidoEvaluacionFormValues>({
    defaultValues: {
      titulo: recursoData?.titulo || '',
      tipo_material: recursoData?.tipo_material || 'Lectura',
      duracion_minutos: (recursoData as any)?.duracion_minutos ?? '',
      estado: recursoData?.activo === 1 ? 'publicado' : 'borrador',
      obligatorio: Boolean(recursoData?.obligatorio),
      file: recursoData?.file || null,
    },
    mode: 'onSubmit',
  });

  const estadoSeleccionado = watch('estado');
  const estadoActualConfig =
    ESTADOS_CONFIG.find((e) => e.id === estadoSeleccionado) || ESTADOS_CONFIG[2];

  useEffect(() => {
    if (recursoData) {
      reset({
        titulo: recursoData.titulo || '',
        tipo_material: recursoData.tipo_material || 'Lectura',
        duracion_minutos: (recursoData as any)?.duracion_minutos ?? '',
        estado: recursoData.activo === 1 ? 'publicado' : 'borrador',
        obligatorio: Boolean(recursoData.obligatorio),
        file: recursoData.file || null,
      });
    }
  }, [recursoData, reset]);

  const handleBack = () => {
    onBack();
  };

  const handleClose = () => {
    if (!isSaving) {
      onClose();
    }
  };

  const handleFormSubmit = (data: ContenidoEvaluacionFormValues) => {
    setIsSaving(true);
    if (onSubmit) {
      onSubmit(data);
    }
    setIsSaving(false);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          {!isEditMode && (
            <IconButton size="small" onClick={handleBack} sx={{ color: '#6B7280', p: 0 }} type="button">
              <ChevronLeftIcon />
            </IconButton>
          )}
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', fontSize: '1.1rem', lineHeight: 1.2 }}>
              {!isEditMode ? 'Subir archivo' : 'Editar elemento'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
              PDF, video, SCORM u otro formato
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={handleClose} sx={{ color: '#9CA3AF' }} type="button">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Formulario */}
      <Stack spacing={2.5}>
        {/* 1. Nombre del elemento */}
        <Controller
          name="titulo"
          control={control}
          rules={{ required: 'Este campo es requerido' }}
          render={({ field }) => (
            <TextField
              {...field}
              id="titulo"
              label="Nombre del elemento *"
              placeholder="Ej. Presentación del módulo"
              fullWidth
              variant="outlined"
              size="medium"
              error={!!errors.titulo}
              helperText={errors.titulo?.message}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: '#FAFAFA',
                },
              }}
            />
          )}
        />

        {/* 2. Tipo de elemento y Duración (min) */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          {/* Tipo de elemento */}
          <Box sx={{ flex: 1.8 }}>
            <Controller
              name="tipo_material"
              control={control}
              rules={{ required: 'Este campo es requerido' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  id="tipo_material"
                  label="Tipo de elemento *"
                  variant="outlined"
                  size="medium"
                  error={!!errors.tipo_material}
                  helperText={errors.tipo_material?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: '#FAFAFA',
                    },
                  }}
                >
                  {TIPOS_ELEMENTO.map((tipo) => (
                    <MenuItem key={tipo} value={tipo}>
                      {tipo}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Box>

          {/* Duración (min) */}
          <Box sx={{ flex: 1 }}>
            <Controller
              name="duracion_minutos"
              control={control}
              rules={{
                required: 'Este campo es requerido',
                min: { value: 0, message: 'Debe ser >= 0' },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="duracion_minutos"
                  label="Duración (min) *"
                  placeholder="Ej. 20"
                  type="number"
                  fullWidth
                  variant="outlined"
                  size="medium"
                  error={!!errors.duracion_minutos}
                  helperText={errors.duracion_minutos?.message}
                  inputProps={{ min: 0 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: '#FAFAFA',
                    },
                  }}
                />
              )}
            />
          </Box>
        </Stack>

        {/* 3. Estado */}
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#374151', mb: 1 }}>
            Estado
          </Typography>
          <Controller
            name="estado"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Box>
                {/* Control segmentado */}
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    backgroundColor: '#F3F4F6',
                    borderRadius: '12px',
                    p: '4px',
                    gap: 0.5,
                  }}
                >
                  {ESTADOS_CONFIG.map((estado) => {
                    const isSelected = value === estado.id;
                    return (
                      <Box
                        key={estado.id}
                        onClick={() => onChange(estado.id)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          px: 2,
                          py: 0.8,
                          borderRadius: '9px',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
                          boxShadow: isSelected ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                          color: isSelected ? '#111827' : '#4B5563',
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: '0.88rem',
                          transition: 'all 0.15s ease',
                          userSelect: 'none',
                          '&:hover': {
                            backgroundColor: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)',
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: estado.dotColor,
                          }}
                        />
                        {estado.label}
                      </Box>
                    );
                  })}
                </Box>

                {/* Texto descriptivo según el estado */}
                <Typography variant="caption" sx={{ color: '#6B7280', display: 'block', mt: 1, fontSize: '0.8rem' }}>
                  {estadoActualConfig.helperText}
                </Typography>
              </Box>
            )}
          />
        </Box>

        {/* 4. Elemento obligatorio */}
        <Controller
          name="obligatorio"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: '14px 18px',
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
              }}
            >
              <Box sx={{ pr: 2 }}>
                <Typography sx={{ fontWeight: 700, color: '#111827', fontSize: '0.92rem', lineHeight: 1.3 }}>
                  Elemento obligatorio
                </Typography>
                <Typography variant="caption" sx={{ color: '#6B7280', display: 'block', mt: 0.4, fontSize: '0.8rem' }}>
                  {value
                    ? 'El alumno debe completarlo obligatoriamente para su avance.'
                    : 'El alumno puede omitirlo sin afectar su avance.'}
                </Typography>
              </Box>
              <Switch
                checked={value}
                onChange={(e) => onChange(e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#B82338',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: '#B82338',
                  },
                }}
              />
            </Box>
          )}
        />

        {/* 5. Zona Dropzone para archivo */}
        <Controller
          name="file"
          control={control}
          rules={{
            required: isEditMode ? false : 'Debes seleccionar un archivo',
          }}
          render={({ field: { value: selectedFile, onChange } }) => {
            const fileHasError = !!errors.file;

            const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
              if (e.target.files && e.target.files[0]) {
                onChange(e.target.files[0]);
              }
              e.target.value = '';
            };

            const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                onChange(e.dataTransfer.files[0]);
              }
            };

            const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(true);
            };

            const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(false);
            };

            return (
              <Box>
                <Box
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  sx={{
                    p: 3.5,
                    borderRadius: '16px',
                    border: fileHasError
                      ? `2px dashed ${errorColor}`
                      : isDragging
                      ? '2px dashed #3B82F6'
                      : '2px dashed #E5E7EB',
                    backgroundColor: isDragging ? '#EFF6FF' : '#FAFAFA',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.8,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <CloudUploadOutlinedIcon
                    sx={{
                      fontSize: 42,
                      color: fileHasError ? errorColor : '#4B5563',
                      mb: 0.5,
                    }}
                  />

                  <Typography
                    sx={{
                      fontWeight: 600,
                      color: '#1F2937',
                      fontSize: '0.95rem',
                      textAlign: 'center',
                    }}
                  >
                    Arrastrar archivo aquí
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: '#6B7280',
                      fontSize: '0.8rem',
                      textAlign: 'center',
                      mb: 1.5,
                    }}
                  >
                    PDF, video, SCORM u otro formato
                  </Typography>

                  {/* Archivo seleccionado (si existe) */}
                  {selectedFile && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 1.5,
                        px: 1.5,
                        py: 0.8,
                        borderRadius: '8px',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        maxWidth: '90%',
                      }}
                    >
                      <InsertDriveFileOutlinedIcon sx={{ color: '#059669', fontSize: 20, flexShrink: 0 }} />
                      <Typography
                        variant="caption"
                        sx={{
                          color: '#065F46',
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChange(null);
                        }}
                        sx={{ color: '#059669', p: 0.2, ml: 0.5 }}
                        title="Quitar archivo"
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Box>
                  )}

                  {fileHasError && (
                    <Typography
                      variant="caption"
                      sx={{ color: errorColor, fontWeight: 600, mb: 1, textAlign: 'center' }}
                    >
                      {errors.file?.message}
                    </Typography>
                  )}

                  <Button
                    variant="outlined"
                    component="label"
                    sx={{
                      borderColor: '#E5E7EB',
                      color: '#374151',
                      borderRadius: '10px',
                      textTransform: 'none',
                      px: 3,
                      py: 0.8,
                      fontWeight: 600,
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                      '&:hover': {
                        borderColor: '#D1D5DB',
                        backgroundColor: 'background.default',
                      },
                    }}
                  >
                    Explorar archivos
                    <input
                      type="file"
                      hidden
                      accept=".pdf,.mp4,.mov,.avi,.mkv,.zip,.scorm,.doc,.docx,.ppt,.pptx,application/pdf,application/zip,video/*"
                      onChange={handleFileChange}
                    />
                  </Button>
                </Box>
              </Box>
            );
          }}
        />

        {/* Botones de Acción */}
        <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
          <Button
            fullWidth
            type="button"
            variant="outlined"
            onClick={handleBack}
            disabled={isSaving}
            sx={{
              borderColor: '#E5E7EB',
              color: '#374151',
              borderRadius: '10px',
              textTransform: 'none',
              py: 1.2,
              fontWeight: 600,
              '&:hover': {
                borderColor: '#D1D5DB',
                backgroundColor: 'background.default',
              },
            }}
          >
            {!isEditMode ? 'Atrás' : 'Cancelar'}
          </Button>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={isSaving}
            sx={{
              backgroundColor: '#B82338',
              color: '#FFF',
              borderRadius: '10px',
              textTransform: 'none',
              py: 1.2,
              fontWeight: 600,
              '&:hover': { backgroundColor: '#991B1B' },
            }}
          >
            {!isEditMode ? 'Guardar elemento' : 'Editar elemento'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};