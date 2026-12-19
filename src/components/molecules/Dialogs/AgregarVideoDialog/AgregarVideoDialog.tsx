import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Stack,
  Alert,
} from '@mui/material';

// Iconos MUI
import CloseIcon from '@mui/icons-material/Close';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

export interface VideoElementoData {
  id?: string | number;
  titulo: string;
  enlaceVimeo: string;
  thumbnailFile?: File | null;
  thumbnailUrl?: string;
  formato?: string;
}

export interface AgregarVideoDialogProps {
  open: boolean;
  onClose: () => void;
  onSave?: (data: VideoElementoData) => void;
  initialData?: VideoElementoData | null;
}

export const AgregarVideoDialog: React.FC<AgregarVideoDialogProps> = ({
  open,
  onClose,
  onSave,
  initialData,
}) => {
  const [titulo, setTitulo] = useState<string>('');
  const [enlaceVimeo, setEnlaceVimeo] = useState<string>('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Inicializar o limpiar campos al abrir/cambiar initialData
  useEffect(() => {
    if (open) {
      if (initialData) {
        setTitulo(initialData.titulo || '');
        setEnlaceVimeo(initialData.enlaceVimeo || '');
        setThumbnailPreview(initialData.thumbnailUrl || null);
        setThumbnailFile(initialData.thumbnailFile || null);
      } else {
        setTitulo('');
        setEnlaceVimeo('');
        setThumbnailFile(null);
        setThumbnailPreview(null);
      }
      setErrorMsg(null);
      setIsSaving(false);
    }
  }, [open, initialData]);

  // Manejador para cargar archivo
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('El archivo seleccionado debe ser una imagen (JPG, PNG, WebP, etc.).');
      return;
    }
    setErrorMsg(null);
    setThumbnailFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setThumbnailPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  const handleRemoveThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  const handleSave = async () => {
    const cleanTitulo = titulo.trim();
    const cleanEnlace = enlaceVimeo.trim();

    if (!cleanTitulo) {
      setErrorMsg('El título del video es obligatorio.');
      return;
    }

    if (!cleanEnlace) {
      setErrorMsg('El enlace de Vimeo es obligatorio.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const dataToSave: VideoElementoData = {
        id: initialData?.id || Date.now(),
        titulo: cleanTitulo,
        enlaceVimeo: cleanEnlace,
        thumbnailFile,
        thumbnailUrl: thumbnailPreview || undefined,
        formato: 'MP4',
      };

      onSave?.(dataToSave);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar el video.');
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = titulo.trim().length > 0 && enlaceVimeo.trim().length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
        },
      }}
    >
      {/* 1. HEADER */}
      <Box
        sx={{
          p: 2.5,
          pb: 2,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          borderBottom: '1px solid #F3F4F6',
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: '#111827', fontSize: '1.05rem', lineHeight: 1.25 }}
          >
            {initialData ? 'Editar video' : 'Agregar video'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.8rem', mt: 0.3, display: 'block' }}>
            Elementos Audiovisuales del curso
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: '#9CA3AF',
            p: 0.5,
            '&:hover': { color: '#4B5563', backgroundColor: '#F3F4F6' },
          }}
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      {/* 2. BODY / FORM */}
      <DialogContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ fontSize: '0.8rem', py: 0.5 }}>
            {errorMsg}
          </Alert>
        )}

        {/* Título del video */}
        <Box>
          <TextField
            fullWidth
            required
            label="Título del video"
            placeholder="Ej. Video introductorio"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '10px',
                fontSize: '0.875rem',
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#E5E7EB' },
                '&:hover fieldset': { borderColor: '#D1D5DB' },
                '&.Mui-focused fieldset': { borderColor: '#111827' },
              },
              '& .MuiInputLabel-root': {
                color: '#6B7280',
                fontSize: '0.875rem',
                fontWeight: 500,
                backgroundColor: '#FFFFFF',
                px: 0.5,
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#111827' },
            }}
          />
        </Box>

        {/* Enlace de Vimeo */}
        <Box>
          <TextField
            fullWidth
            required
            label="Enlace de Vimeo"
            placeholder="https://vimeo.com/..."
            value={enlaceVimeo}
            onChange={(e) => setEnlaceVimeo(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '10px',
                fontSize: '0.875rem',
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#E5E7EB' },
                '&:hover fieldset': { borderColor: '#D1D5DB' },
                '&.Mui-focused fieldset': { borderColor: '#111827' },
              },
              '& .MuiInputLabel-root': {
                color: '#6B7280',
                fontSize: '0.875rem',
                fontWeight: 500,
                backgroundColor: '#FFFFFF',
                px: 0.5,
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#111827' },
            }}
          />
        </Box>

        {/* Thumbnail de portada (opcional) */}
        <Box>
          <Typography
            variant="body2"
            sx={{ color: '#4B5563', fontSize: '0.85rem', fontWeight: 500, mb: 1 }}
          >
            Thumbnail de portada (opcional)
          </Typography>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleInputChange}
          />

          {!thumbnailPreview ? (
            <Box
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              sx={{
                border: isDragging ? '1.5px dashed #2563EB' : '1.5px dashed #D1D5DB',
                backgroundColor: isDragging ? '#EFF6FF' : '#FFFFFF',
                borderRadius: '12px',
                p: 3,
                py: 3.5,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.8,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: '#9CA3AF',
                  backgroundColor: 'background.default',
                },
              }}
            >
              <ImageOutlinedIcon sx={{ fontSize: 32, color: '#6B7280' }} />
              <Typography variant="body2" sx={{ color: '#374151', fontSize: '0.85rem', fontWeight: 500 }}>
                Arrastra una imagen aquí
              </Typography>
              <Typography variant="caption" sx={{ color: '#9CA3AF', fontSize: '0.75rem' }}>
                o
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                sx={{
                  mt: 0.3,
                  borderColor: '#E5E7EB',
                  color: '#374151',
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  px: 2,
                  py: 0.5,
                  backgroundColor: '#FFFFFF',
                  boxShadow: 'none',
                  '&:hover': {
                    borderColor: '#D1D5DB',
                    backgroundColor: 'background.default',
                    boxShadow: 'none',
                  },
                }}
              >
                Explorar archivos
              </Button>
            </Box>
          ) : (
            <Box
              sx={{
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                p: 1.5,
                backgroundColor: 'background.default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                <Box
                  component="img"
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  sx={{
                    width: 54,
                    height: 54,
                    borderRadius: '8px',
                    objectFit: 'cover',
                    border: '1px solid #E5E7EB',
                    backgroundColor: '#FFFFFF',
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ color: '#1F2937', fontWeight: 600, fontSize: '0.85rem' }}
                  >
                    {thumbnailFile?.name || 'Thumbnail cargado'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem' }}>
                    {thumbnailFile ? `${(thumbnailFile.size / 1024).toFixed(1)} KB` : 'Imagen de portada'}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={0.5}>
                <Button
                  size="small"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    color: '#4B5563',
                    p: '4px 8px',
                    '&:hover': { backgroundColor: '#E5E7EB' },
                  }}
                >
                  Cambiar
                </Button>
                <IconButton
                  size="small"
                  onClick={handleRemoveThumbnail}
                  sx={{
                    color: '#EF4444',
                    p: '4px',
                    '&:hover': { backgroundColor: '#FEE2E2' },
                  }}
                >
                  <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Stack>
            </Box>
          )}
        </Box>
      </DialogContent>

      {/* 3. FOOTER */}
      <Box
        sx={{
          p: 2,
          px: 2.5,
          borderTop: '1px solid #F3F4F6',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            onClick={onClose}
            disabled={isSaving}
            sx={{
              flex: 1,
              borderColor: '#E5E7EB',
              color: '#374151',
              borderRadius: '10px',
              py: 1,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              backgroundColor: '#FFFFFF',
              boxShadow: 'none',
              '&:hover': {
                borderColor: '#D1D5DB',
                backgroundColor: 'background.default',
                boxShadow: 'none',
              },
            }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!isFormValid || isSaving}
            sx={{
              flex: 1.6,
              backgroundColor: '#111827',
              color: '#FFFFFF',
              borderRadius: '10px',
              py: 1,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#1F2937',
                boxShadow: 'none',
              },
              '&.Mui-disabled': {
                backgroundColor: '#E5E7EB',
                color: '#9CA3AF',
              },
            }}
          >
            {isSaving ? 'Guardando...' : 'Guardar video'}
          </Button>
        </Stack>
      </Box>
    </Dialog>
  );
};
