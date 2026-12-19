import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Paper,
  Stack,
  IconButton,
  Button,
  TextField,
  Divider,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Tooltip,
} from '@mui/material';

// Iconos MUI
import CloseIcon from '@mui/icons-material/Close';
import UploadOutlinedIcon from '@mui/icons-material/UploadOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import AddIcon from '@mui/icons-material/Add';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import LinkIcon from '@mui/icons-material/Link';

export interface QuestionItem {
  id: string;
  pregunta: string;
  tipo: string;
  descripcion?: string;
  opciones: string[];
  esObligatoria: boolean;
}

export interface ConfiguracionPruebaData {
  tipoPrueba: 'inicial' | 'final';
  titulo: string;
  modoContenido: 'archivo' | 'texto';
  archivo?: File | null;
  googleFormsUrl?: string;
  preguntas?: QuestionItem[];
}

interface ConfigurarPruebaCompetenciasDialogProps {
  open: boolean;
  tipoPrueba: 'inicial' | 'final' | null;
  cursoTitulo?: string;
  onClose: () => void;
  onSave?: (data: ConfiguracionPruebaData) => void;
}

export const ConfigurarPruebaCompetenciasDialog: React.FC<ConfigurarPruebaCompetenciasDialogProps> = ({
  open,
  tipoPrueba,
  cursoTitulo = 'Fundamentos de Administración',
  onClose,
  onSave,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [tituloPrueba, setTituloPrueba] = useState<string>('');
  const [modoContenido, setModoContenido] = useState<'archivo' | 'texto'>('texto');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [googleFormsUrl, setGoogleFormsUrl] = useState<string>('');
  const [showFormsInput, setShowFormsInput] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preguntas, setPreguntas] = useState<QuestionItem[]>([
    {
      id: '1',
      pregunta: '',
      tipo: 'Opción múltiple',
      descripcion: '',
      opciones: ['Opción 1', 'Opción 2'],
      esObligatoria: false,
    },
    {
      id: '2',
      pregunta: '',
      tipo: 'Opción múltiple',
      descripcion: '',
      opciones: ['Opción 1', 'Opción 2'],
      esObligatoria: false,
    },
    {
      id: '3',
      pregunta: '',
      tipo: 'Opción múltiple',
      descripcion: '',
      opciones: ['Opción 1', 'Opción 2'],
      esObligatoria: false,
    },
  ]);

  // Al abrir o cambiar tipoPrueba, inicializar valores
  useEffect(() => {
    if (open) {
      setCurrentStep(1);
      setTituloPrueba(
        tipoPrueba === 'inicial'
          ? 'Diagnóstico inicial de competencias'
          : 'Evaluación final de competencias'
      );
      setModoContenido('texto');
      setArchivo(null);
      setGoogleFormsUrl('');
      setShowFormsInput(false);
    }
  }, [open, tipoPrueba]);

  const handleClose = () => {
    setCurrentStep(1);
    onClose();
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!tituloPrueba.trim()) return;
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (modoContenido === 'texto') {
        setCurrentStep(3);
      } else {
        handleSave();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleAddQuestion = () => {
    const newId = String(Date.now());
    setPreguntas((prev) => [
      ...prev,
      {
        id: newId,
        pregunta: '',
        tipo: 'Opción múltiple',
        descripcion: '',
        opciones: ['Opción 1', 'Opción 2'],
        esObligatoria: false,
      },
    ]);
  };

  const handleDeleteQuestion = (id: string) => {
    setPreguntas((prev) => prev.filter((q) => q.id !== id));
  };

  const handleUpdateQuestion = (id: string, field: keyof QuestionItem, value: any) => {
    setPreguntas((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const handleAddOption = (questionId: string) => {
    setPreguntas((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            opciones: [...q.opciones, `Opción ${q.opciones.length + 1}`],
          };
        }
        return q;
      })
    );
  };

  const handleUpdateOption = (questionId: string, optIndex: number, text: string) => {
    setPreguntas((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          const newOptions = [...q.opciones];
          newOptions[optIndex] = text;
          return { ...q, opciones: newOptions };
        }
        return q;
      })
    );
  };

  const handleDeleteOption = (questionId: string, optIndex: number) => {
    setPreguntas((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            opciones: q.opciones.filter((_, idx) => idx !== optIndex),
          };
        }
        return q;
      })
    );
  };

  const handleSave = () => {
    if (tipoPrueba) {
      onSave?.({
        tipoPrueba,
        titulo: tituloPrueba,
        modoContenido,
        archivo: modoContenido === 'archivo' ? archivo : null,
        googleFormsUrl: modoContenido === 'archivo' && googleFormsUrl ? googleFormsUrl : undefined,
        preguntas: modoContenido === 'texto' ? preguntas : [],
      });
    }
    handleClose();
  };

  const dialogTitle =
    tipoPrueba === 'inicial'
      ? 'Prueba de competencias inicial'
      : 'Prueba de competencias final';

  const steps = [
    { num: 1, label: 'Título' },
    { num: 2, label: 'Contenido' },
    { num: 3, label: 'Preguntas' },
  ];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: '16px',
            p: 3,
            maxWidth: 620,
            overflow: 'hidden',
          },
        },
      }}
    >
      {/* 1. HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', fontSize: '1.25rem', lineHeight: 1.2 }}>
            {dialogTitle}
          </Typography>
          <Typography variant="body2" sx={{ color: '#6B7280', fontSize: '0.875rem', mt: 0.3 }}>
            {cursoTitulo}
          </Typography>
        </Box>
        <IconButton size="small" onClick={handleClose} sx={{ color: '#9CA3AF', p: 0.5 }}>
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      {/* 2. STEPPER */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        {steps.map((step, idx) => {
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;

          return (
            <React.Fragment key={step.num}>
              {isActive ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    backgroundColor: '#EFF6FF',
                    borderRadius: '20px',
                    px: 1.5,
                    py: 0.6,
                  }}
                >
                  <Box
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {step.num}
                  </Box>
                  <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>
                    {step.label}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: isCompleted ? '#DCFCE7' : '#F3F4F6',
                      color: isCompleted ? '#16A34A' : '#9CA3AF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {step.num}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      color: isCompleted ? '#374151' : '#9CA3AF',
                    }}
                  >
                    {step.label}
                  </Typography>
                </Box>
              )}

              {idx < steps.length - 1 && (
                <Box
                  sx={{
                    width: 24,
                    height: '1px',
                    backgroundColor: '#E5E7EB',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </Box>

      <Divider sx={{ mb: 3, borderColor: '#F3F4F6' }} />

      {/* 3. CONTENIDO DEL PASO */}
      <DialogContent sx={{ p: 0, overflowY: 'auto', maxHeight: '55vh' }}>
        {/* PASO 1: TÍTULO */}
        {currentStep === 1 && (
          <Box sx={{ pt: 1, pb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#374151', mb: 1 }}>
              Título de la prueba *
            </Typography>
            <TextField
              fullWidth
              placeholder="Ej. Diagnóstico inicial de competencias"
              value={tituloPrueba}
              onChange={(e) => setTituloPrueba(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '0.9rem',
                  '& fieldset': { borderColor: '#E5E7EB' },
                  '&:hover fieldset': { borderColor: '#D1D5DB' },
                  '&.Mui-focused fieldset': { borderColor: '#2563EB' },
                },
              }}
            />
          </Box>
        )}

        {/* PASO 2: CONTENIDO */}
        {currentStep === 2 && (
          <Box sx={{ pt: 1, pb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#374151', mb: 2 }}>
              ¿Cómo quieres crear el contenido?
            </Typography>

            {/* Input oculto para cargar archivos */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setArchivo(f);
                  setModoContenido('archivo');
                  setGoogleFormsUrl('');
                  setShowFormsInput(false);
                }
              }}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
              }}
            >
              {/* Opción 1: Cargar archivo */}
              <Paper
                elevation={0}
                onClick={() => {
                  if (modoContenido !== 'archivo') {
                    setModoContenido('archivo');
                  }
                  if (!archivo && !googleFormsUrl) {
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) {
                    setArchivo(f);
                    setModoContenido('archivo');
                    setGoogleFormsUrl('');
                    setShowFormsInput(false);
                  }
                }}
                sx={{
                  p: 2,
                  minHeight: 125,
                  height: 125,
                  boxSizing: 'border-box',
                  borderRadius: '12px',
                  border: modoContenido === 'archivo' ? '1.5px solid #3B82F6' : '1px solid #E5E7EB',
                  backgroundColor: modoContenido === 'archivo' ? '#EFF6FF' : '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.2s ease',
                  overflow: 'hidden',
                  '&:hover': {
                    borderColor: '#93C5FD',
                    backgroundColor: modoContenido === 'archivo' ? '#EFF6FF' : '#F4F3F0',
                  },
                }}
              >
                {archivo ? (
                  /* Archivo cargado en la tarjeta */
                  <Box sx={{ width: '100%', px: 1 }}>
                    <Stack direction="row" spacing={0.8} alignItems="center" justifyContent="center" sx={{ mb: 0.3 }}>
                      <InsertDriveFileOutlinedIcon sx={{ color: '#2563EB', fontSize: 22, flexShrink: 0 }} />
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          color: '#111827',
                          fontSize: '0.85rem',
                          maxWidth: 170,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {archivo.name}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem', display: 'block' }}>
                      {(archivo.size / 1024).toFixed(0)} KB · Clic para cambiar
                    </Typography>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setArchivo(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      sx={{
                        color: '#EF4444',
                        textTransform: 'none',
                        fontSize: '0.7rem',
                        p: 0,
                        mt: 0.5,
                        minWidth: 0,
                        '&:hover': { background: 'transparent', textDecoration: 'underline' },
                      }}
                    >
                      Quitar archivo
                    </Button>
                  </Box>
                ) : googleFormsUrl ? (
                  /* Google Forms cargado en la tarjeta */
                  <Box sx={{ width: '100%', px: 1 }}>
                    <Stack direction="row" spacing={0.8} alignItems="center" justifyContent="center" sx={{ mb: 0.3 }}>
                      <LinkIcon sx={{ color: '#7C3AED', fontSize: 22, flexShrink: 0 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827', fontSize: '0.85rem' }}>
                        Google Forms vinculado
                      </Typography>
                    </Stack>
                    <Typography
                      variant="caption"
                      sx={{
                        color: '#6B7280',
                        fontSize: '0.75rem',
                        display: 'block',
                        maxWidth: 190,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {googleFormsUrl}
                    </Typography>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGoogleFormsUrl('');
                        setShowFormsInput(true);
                      }}
                      sx={{
                        color: '#EF4444',
                        textTransform: 'none',
                        fontSize: '0.7rem',
                        p: 0,
                        mt: 0.5,
                        minWidth: 0,
                        '&:hover': { background: 'transparent', textDecoration: 'underline' },
                      }}
                    >
                      Cambiar enlace
                    </Button>
                  </Box>
                ) : (
                  /* Estado por defecto de Cargar archivo */
                  <>
                    <UploadOutlinedIcon sx={{ fontSize: 26, color: modoContenido === 'archivo' ? '#2563EB' : '#4B5563', mb: 0.5 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827', fontSize: '0.875rem', mb: 0.2 }}>
                      Cargar archivo
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem', lineHeight: 1.2 }}>
                      PDF, Word o{' '}
                      <Tooltip title="Clic aqui para agregar URL de Google Forms" arrow placement="bottom">
                        <Typography
                          component="span"
                          onClick={(e) => {
                            e.stopPropagation();
                            setModoContenido('archivo');
                            setShowFormsInput(true);
                          }}
                          sx={{
                            color: '#2563EB',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            '&:hover': { color: '#1D4ED8' },
                          }}
                        >
                          Google Forms
                        </Typography>
                      </Tooltip>
                    </Typography>
                  </>
                )}
              </Paper>

              {/* Opción 2: Crear con texto */}
              <Paper
                elevation={0}
                onClick={() => {
                  setModoContenido('texto');
                  setShowFormsInput(false);
                }}
                sx={{
                  p: 2,
                  minHeight: 125,
                  height: 125,
                  boxSizing: 'border-box',
                  borderRadius: '12px',
                  border: modoContenido === 'texto' ? '1.5px solid #3B82F6' : '1px solid #E5E7EB',
                  backgroundColor: modoContenido === 'texto' ? '#EFF6FF' : '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#93C5FD',
                    backgroundColor: modoContenido === 'texto' ? '#EFF6FF' : '#F4F3F0',
                  },
                }}
              >
                <Box
                  component="svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={modoContenido === 'texto' ? '#2563EB' : '#4B5563'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  sx={{
                    width: 26,
                    height: 26,
                    minWidth: 26,
                    minHeight: 26,
                    maxWidth: 26,
                    maxHeight: 26,
                    mb: 0.8,
                    display: 'block',
                  }}
                >
                  <line x1="4" y1="5" x2="4" y2="19" />
                  <line x1="9" y1="7" x2="20" y2="7" />
                  <line x1="9" y1="12" x2="16" y2="12" />
                  <line x1="9" y1="17" x2="19" y2="17" />
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827', fontSize: '0.875rem', mb: 0.2 }}>
                  Crear con texto
                </Typography>
                <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem', lineHeight: 1.2 }}>
                  Escribe preguntas dentro del sistema
                </Typography>
              </Paper>
            </Box>

            {/* Input integrado para enlace de Google Forms */}
            {showFormsInput && !archivo && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  borderRadius: '10px',
                  backgroundColor: 'background.default',
                  border: '1px solid #E5E7EB',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#374151', display: 'block', mb: 0.8 }}>
                  Enlace o URL del formulario de Google Forms:
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="https://docs.google.com/forms/d/..."
                    value={googleFormsUrl}
                    onChange={(e) => setGoogleFormsUrl(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        backgroundColor: '#FFFFFF',
                        fontSize: '0.85rem',
                        '& fieldset': { borderColor: '#E5E7EB' },
                      },
                    }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => {
                      if (googleFormsUrl.trim()) {
                        setShowFormsInput(false);
                      }
                    }}
                    disabled={!googleFormsUrl.trim()}
                    sx={{
                      backgroundColor: '#111827',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '0.8rem',
                      px: 2,
                      height: '40px',
                      boxShadow: 'none',
                      flexShrink: 0,
                      '&:hover': { backgroundColor: '#1F2937' },
                    }}
                  >
                    Vincular
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setShowFormsInput(false);
                      setGoogleFormsUrl('');
                    }}
                    sx={{ color: '#9CA3AF' }}
                  >
                    <CloseIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Stack>
              </Box>
            )}
          </Box>
        )}

        {/* PASO 3: PREGUNTAS */}
        {currentStep === 3 && (
          <Box sx={{ pt: 1, pb: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {preguntas.map((q, idx) => (
              <Paper
                key={q.id}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                {/* Fila 1: Número, Input pregunta, Select tipo, Botón eliminar */}
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography sx={{ fontWeight: 600, color: '#374151', minWidth: '16px', fontSize: '0.9rem' }}>
                    {idx + 1}.
                  </Typography>

                  <TextField
                    size="small"
                    placeholder="Escribe la pregunta..."
                    value={q.pregunta}
                    onChange={(e) => handleUpdateQuestion(q.id, 'pregunta', e.target.value)}
                    sx={{
                      flex: 1,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        '& fieldset': { borderColor: '#E5E7EB' },
                      },
                    }}
                  />

                  <Select
                    size="small"
                    value={q.tipo}
                    onChange={(e) => handleUpdateQuestion(q.id, 'tipo', e.target.value)}
                    sx={{
                      width: 170,
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      '& fieldset': { borderColor: '#E5E7EB' },
                    }}
                  >
                    <MenuItem value="Opción múltiple" sx={{ fontSize: '0.85rem' }}>Opción múltiple</MenuItem>
                    <MenuItem value="Respuesta corta" sx={{ fontSize: '0.85rem' }}>Respuesta corta</MenuItem>
                    <MenuItem value="Verdadero / Falso" sx={{ fontSize: '0.85rem' }}>Verdadero / Falso</MenuItem>
                  </Select>

                  <IconButton
                    size="small"
                    onClick={() => handleDeleteQuestion(q.id)}
                    sx={{ color: '#9CA3AF', p: 0.5, '&:hover': { color: '#EF4444' } }}
                  >
                    <DeleteOutlineOutlinedIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Stack>

                {/* Fila 2: Descripción o ayuda */}
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Descripción o ayuda (opcional)"
                  value={q.descripcion || ''}
                  onChange={(e) => handleUpdateQuestion(q.id, 'descripcion', e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      backgroundColor: '#FAFAFA',
                      '& fieldset': { borderColor: '#F3F4F6' },
                    },
                  }}
                />

                {/* Opciones si es Opción múltiple */}
                {q.tipo === 'Opción múltiple' && (
                  <Stack spacing={1} sx={{ mt: 0.5 }}>
                    {q.opciones.map((opt, optIndex) => (
                      <Stack key={optIndex} direction="row" spacing={1} alignItems="center">
                        <RadioButtonUncheckedIcon sx={{ fontSize: 18, color: '#9CA3AF' }} />
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Opción"
                          value={opt}
                          onChange={(e) => handleUpdateOption(q.id, optIndex, e.target.value)}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              '& fieldset': { borderColor: '#E5E7EB' },
                            },
                          }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteOption(q.id, optIndex)}
                          sx={{ color: '#9CA3AF', p: 0.5 }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Stack>
                    ))}

                    <Button
                      variant="text"
                      size="small"
                      onClick={() => handleAddOption(q.id)}
                      sx={{
                        color: '#2563EB',
                        textTransform: 'none',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        alignSelf: 'flex-start',
                        p: 0,
                        '&:hover': { background: 'transparent', textDecoration: 'underline' },
                      }}
                    >
                      + Agregar opción
                    </Button>
                  </Stack>
                )}

                {/* Fila inferior: Checkbox Obligatoria */}
                <Box>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={q.esObligatoria}
                        onChange={(e) => handleUpdateQuestion(q.id, 'esObligatoria', e.target.checked)}
                        sx={{ color: '#D1D5DB', '&.Mui-checked': { color: '#2563EB' }, p: 0.5 }}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ color: '#4B5563', fontSize: '0.85rem' }}>
                        Obligatoria
                      </Typography>
                    }
                  />
                </Box>
              </Paper>
            ))}

            {/* Botón Agregar pregunta con borde punteado */}
            <Box
              onClick={handleAddQuestion}
              sx={{
                border: '1px dashed #D1D5DB',
                borderRadius: '10px',
                p: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.5,
                cursor: 'pointer',
                backgroundColor: '#FFFFFF',
                color: '#4B5563',
                fontSize: '0.875rem',
                fontWeight: 500,
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: '#9CA3AF',
                  backgroundColor: 'background.default',
                },
              }}
            >
              <AddIcon sx={{ fontSize: 18 }} />
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                Agregar pregunta
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <Divider sx={{ my: 2, borderColor: '#F3F4F6' }} />

      {/* 4. FOOTER */}
      <Box sx={{ display: 'flex', justifyContent: currentStep === 1 ? 'flex-end' : 'space-between', alignItems: 'center' }}>
        {currentStep > 1 && (
          <Button
            variant="outlined"
            onClick={handleBack}
            sx={{
              borderColor: '#E5E7EB',
              color: '#374151',
              textTransform: 'none',
              borderRadius: '8px',
              px: 2.5,
              py: 0.8,
              fontSize: '0.875rem',
              fontWeight: 500,
              '&:hover': {
                borderColor: '#D1D5DB',
                backgroundColor: 'background.default',
              },
            }}
          >
            Atrás
          </Button>
        )}

        {currentStep === 1 && (
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={!tituloPrueba.trim()}
            sx={{
              backgroundColor: '#111827',
              color: '#FFFFFF',
              textTransform: 'none',
              borderRadius: '8px',
              px: 3,
              py: 0.8,
              fontSize: '0.875rem',
              fontWeight: 500,
              boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#1F2937',
                boxShadow: 'none',
              },
            }}
          >
            Siguiente
          </Button>
        )}

        {currentStep === 2 && (
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={modoContenido === 'archivo' && !archivo && !googleFormsUrl}
            sx={{
              backgroundColor: '#111827',
              color: '#FFFFFF',
              textTransform: 'none',
              borderRadius: '8px',
              px: 3,
              py: 0.8,
              fontSize: '0.875rem',
              fontWeight: 500,
              boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#1F2937',
                boxShadow: 'none',
              },
            }}
          >
            {modoContenido === 'archivo' ? 'Guardar prueba' : 'Continuar'}
          </Button>
        )}

        {currentStep === 3 && (
          <Button
            variant="contained"
            onClick={handleSave}
            sx={{
              backgroundColor: '#111827',
              color: '#FFFFFF',
              textTransform: 'none',
              borderRadius: '8px',
              px: 3,
              py: 0.8,
              fontSize: '0.875rem',
              fontWeight: 500,
              boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#1F2937',
                boxShadow: 'none',
              },
            }}
          >
            Guardar prueba
          </Button>
        )}
      </Box>
    </Dialog>
  );
};
