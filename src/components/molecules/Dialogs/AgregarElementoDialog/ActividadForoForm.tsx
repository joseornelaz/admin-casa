import React, { useEffect, useRef, useState } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Switch from "@mui/material/Switch";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Tooltip from "@mui/material/Tooltip";
import Divider from "@mui/material/Divider";

// Iconos MUI
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import FormatColorTextIcon from '@mui/icons-material/FormatColorText';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatIndentDecreaseIcon from '@mui/icons-material/FormatIndentDecrease';
import FormatIndentIncreaseIcon from '@mui/icons-material/FormatIndentIncrease';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import FormatClearIcon from '@mui/icons-material/FormatClear';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

// Tiptap
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import Image from '@tiptap/extension-image';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

import { Controller, useForm } from "react-hook-form";
import type { RecursosResponse } from '../../../../types/Cursos.interface';
import { useTheme } from '@mui/material/styles';

export type FormEstado = 'publicado' | 'programado' | 'borrador';

export type ActividadForoFormValues = {
  titulo: string;
  tipo_material: string;
  duracion_minutos: number | string;
  estado: FormEstado;
  obligatorio: boolean;
  fecha_limite: string;
  calificacion_maxima: number | string;
  descripcion_html: string;
};

export type ActividadForoFormProps = {
  onClose: () => void;
  onBack: () => void;
  onSubmit?: (data: ActividadForoFormValues) => void;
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
  'Actividad',
  'Foro',
  'Tarea',
  'Proyecto',
  'Lectura',
  'Otro',
];

export const ActividadForoForm: React.FC<ActividadForoFormProps> = ({
  onClose,
  onBack,
  onSubmit,
  recursoData,
  isEditMode = false,
}) => {
  const theme = useTheme();
  const errorColor = theme.palette.error.main;
  const [isSaving, setIsSaving] = useState(false);
  const fileImportRef = useRef<HTMLInputElement>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ActividadForoFormValues>({
    defaultValues: {
      titulo: recursoData?.titulo || '',
      tipo_material: recursoData?.tipo_material || 'Actividad',
      duracion_minutos: (recursoData as any)?.duracion_minutos ?? '20',
      estado: recursoData?.activo === 1 ? 'publicado' : 'borrador',
      obligatorio: Boolean(recursoData?.obligatorio),
      fecha_limite: recursoData?.fecha_entrega || '2026-02-28',
      calificacion_maxima: (recursoData as any)?.calificacion_maxima ?? (recursoData?.ponderable ? String(recursoData.ponderable) : '30'),
      descripcion_html: recursoData?.descripcion_html || '',
    },
    mode: 'onSubmit',
  });

  const estadoSeleccionado = watch('estado');
  const estadoActualConfig =
    ESTADOS_CONFIG.find((e) => e.id === estadoSeleccionado) || ESTADOS_CONFIG[2];

  // Configuración de Tiptap
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextStyle,
      Color,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Image,
    ],
    content: recursoData?.descripcion_html || '',
    onUpdate: ({ editor: ed }) => {
      setValue('descripcion_html', ed.getHTML(), { shouldValidate: true });
    },
  });

  useEffect(() => {
    if (recursoData) {
      reset({
        titulo: recursoData.titulo || '',
        tipo_material: recursoData.tipo_material || 'Actividad',
        duracion_minutos: (recursoData as any)?.duracion_minutos ?? '20',
        estado: recursoData.activo === 1 ? 'publicado' : 'borrador',
        obligatorio: Boolean(recursoData.obligatorio),
        fecha_limite: recursoData.fecha_entrega || '2026-02-28',
        calificacion_maxima: (recursoData as any)?.calificacion_maxima ?? (recursoData.ponderable ? String(recursoData.ponderable) : '30'),
        descripcion_html: recursoData.descripcion_html || '',
      });
      if (editor && recursoData.descripcion_html && editor.getHTML() !== recursoData.descripcion_html) {
        editor.commands.setContent(recursoData.descripcion_html);
      }
    }
  }, [recursoData, reset, editor]);

  const handleBack = () => {
    onBack();
  };

  const handleClose = () => {
    if (!isSaving) {
      onClose();
    }
  };

  const handleFormSubmit = (data: ActividadForoFormValues) => {
    setIsSaving(true);
    const currentHtml = editor ? editor.getHTML() : data.descripcion_html;
    if (onSubmit) {
      onSubmit({
        ...data,
        descripcion_html: currentHtml,
      });
    }
    setIsSaving(false);
  };

  // Determinar el bloque actual en Tiptap (p, h1, h2, h3)
  const getCurrentBlock = (): string => {
    if (!editor) return 'p';
    if (editor.isActive('heading', { level: 1 })) return 'h1';
    if (editor.isActive('heading', { level: 2 })) return 'h2';
    if (editor.isActive('heading', { level: 3 })) return 'h3';
    return 'p';
  };

  const handleFormatBlock = (block: string) => {
    if (!editor) return;
    if (block === 'p') {
      editor.chain().focus().setParagraph().run();
    } else if (block === 'h1') {
      editor.chain().focus().toggleHeading({ level: 1 }).run();
    } else if (block === 'h2') {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    } else if (block === 'h3') {
      editor.chain().focus().toggleHeading({ level: 3 }).run();
    }
  };

  const handleInsertLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL del enlace:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleInsertImage = () => {
    if (!editor) return;
    const url = window.prompt('URL de la imagen:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const handleInsertTable = () => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  // Manejador para importar PDF / Word / Texto
  const handleImportDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        editor.chain().focus().insertContent(`<p>${text.replace(/\n/g, '<br/>')}</p>`).run();
      };
      reader.readAsText(file);
    } else {
      // Para Word o PDF se inserta una tarjeta de referencia visual
      editor.chain().focus().insertContent(
        `<div style="padding: 10px; background-color: #F4F3F0; border: 1px dashed #D1D5DB; border-radius: 8px; margin: 8px 0; display: flex; align-items: center; gap: 8px;">
          📄 <strong>Documento importado:</strong> ${file.name} (${(file.size / 1024).toFixed(1)} KB)
        </div><p></p>`
      ).run();
    }
    e.target.value = '';
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
                {!isEditMode ? 'Actividad' : 'Editar actividad'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                Configura los detalles e instrucciones de la actividad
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
                placeholder="Ej. Caso práctico"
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

          {/* 5. Fecha límite de entrega y Calificación máxima (pts) */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            {/* Fecha límite de entrega */}
            <Box sx={{ flex: 1 }}>
              <Controller
                name="fecha_limite"
                control={control}
                rules={{ required: 'Este campo es requerido' }}
                render={({ field: { value, onChange } }) => (
                  <DatePicker
                    label="Fecha límite de entrega *"
                    format="DD/MM/YYYY"
                    value={value ? dayjs(value) : null}
                    onChange={(newDate) => {
                      onChange(newDate && dayjs(newDate).isValid() ? dayjs(newDate).format('YYYY-MM-DD') : '');
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'outlined',
                        placeholder: '28/02/2026',
                        error: !!errors.fecha_limite,
                        helperText: errors.fecha_limite?.message,
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '12px',
                            backgroundColor: '#FAFAFA',
                          },
                        },
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Calificación máxima (pts) */}
            <Box sx={{ flex: 1 }}>
              <Controller
                name="calificacion_maxima"
                control={control}
                rules={{
                  required: 'Este campo es requerido',
                  min: { value: 0, message: 'Debe ser >= 0' },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id="calificacion_maxima"
                    label="Calificación máxima (pts) *"
                    placeholder="30"
                    type="number"
                    fullWidth
                    variant="outlined"
                    error={!!errors.calificacion_maxima}
                    helperText={errors.calificacion_maxima?.message}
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

          {/* 6. Instrucciones de la actividad (Tiptap Editor) */}
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#111827' }}>
                Instrucciones de la actividad *
              </Typography>
              <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.78rem' }}>
                Texto con formato, tablas, imágenes y archivos
              </Typography>
            </Box>

            {/* Contenedor del Editor */}
            <Box
              sx={{
                borderRadius: '12px',
                border: errors.descripcion_html ? `2px solid ${errorColor}` : '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
              }}
            >
              {/* Barra de Herramientas (Toolbar Tiptap) */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 0.5,
                  p: '6px 10px',
                  backgroundColor: '#FFFFFF',
                  borderBottom: '1px solid #E5E7EB',
                }}
              >
                {/* Selector de Bloque / Párrafo */}
                <Select
                  size="small"
                  value={getCurrentBlock()}
                  onChange={(e) => handleFormatBlock(e.target.value)}
                  sx={{
                    height: 32,
                    fontSize: '0.82rem',
                    borderRadius: '8px',
                    backgroundColor: '#FAFAFA',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#E5E7EB' },
                  }}
                >
                  <MenuItem value="p">Párrafo</MenuItem>
                  <MenuItem value="h1">Título 1</MenuItem>
                  <MenuItem value="h2">Título 2</MenuItem>
                  <MenuItem value="h3">Título 3</MenuItem>
                </Select>

                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 20, my: 'auto' }} />

                {/* Formato de texto básico */}
                <Tooltip title="Negrita (Ctrl+B)">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('bold') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('bold') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <FormatBoldIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Cursiva (Ctrl+I)">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('italic') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('italic') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <FormatItalicIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Subrayado (Ctrl+U)">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleUnderline().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('underline') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('underline') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <FormatUnderlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Tachado">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleStrike().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('strike') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('strike') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <StrikethroughSIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Color de texto">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().setColor('#1D4ED8').run()}
                    sx={{ color: '#1D4ED8', p: 0.6 }}
                  >
                    <FormatColorTextIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 20, my: 'auto' }} />

                {/* Listas y sangría */}
                <Tooltip title="Lista con viñetas">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleBulletList().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('bulletList') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('bulletList') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <FormatListBulletedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Lista numerada">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('orderedList') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('orderedList') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <FormatListNumberedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Disminuir sangría">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().liftListItem('listItem').run()}
                    sx={{ color: '#374151', p: 0.6 }}
                  >
                    <FormatIndentDecreaseIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Aumentar sangría">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().sinkListItem('listItem').run()}
                    sx={{ color: '#374151', p: 0.6 }}
                  >
                    <FormatIndentIncreaseIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 20, my: 'auto' }} />

                {/* Alineación */}
                <Tooltip title="Alinear a la izquierda">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().setTextAlign('left').run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive({ textAlign: 'left' }) ? '#1D4ED8' : '#374151',
                    }}
                  >
                    <FormatAlignLeftIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Centrar">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().setTextAlign('center').run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive({ textAlign: 'center' }) ? '#1D4ED8' : '#374151',
                    }}
                  >
                    <FormatAlignCenterIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Alinear a la derecha">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().setTextAlign('right').run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive({ textAlign: 'right' }) ? '#1D4ED8' : '#374151',
                    }}
                  >
                    <FormatAlignRightIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Justificar">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().setTextAlign('justify').run()}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive({ textAlign: 'justify' }) ? '#1D4ED8' : '#374151',
                    }}
                  >
                    <FormatAlignJustifyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 20, my: 'auto' }} />

                {/* Inserciones */}
                <Tooltip title="Insertar enlace">
                  <IconButton
                    size="small"
                    onClick={handleInsertLink}
                    sx={{
                      p: 0.6,
                      color: editor?.isActive('link') ? '#1D4ED8' : '#374151',
                      backgroundColor: editor?.isActive('link') ? '#EFF6FF' : 'transparent',
                    }}
                  >
                    <InsertLinkIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Insertar tabla">
                  <IconButton size="small" onClick={handleInsertTable} sx={{ color: '#374151', p: 0.6 }}>
                    <TableChartOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Insertar imagen">
                  <IconButton size="small" onClick={handleInsertImage} sx={{ color: '#374151', p: 0.6 }}>
                    <ImageOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Adjuntar archivo">
                  <IconButton size="small" onClick={() => fileImportRef.current?.click()} sx={{ color: '#374151', p: 0.6 }}>
                    <AttachFileIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Línea divisoria">
                  <IconButton size="small" onClick={() => editor?.chain().focus().setHorizontalRule().run()} sx={{ color: '#374151', p: 0.6 }}>
                    <HorizontalRuleIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Limpiar formato">
                  <IconButton
                    size="small"
                    onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
                    sx={{ color: '#374151', p: 0.6 }}
                  >
                    <FormatClearIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                {/* Botón Importar PDF / Word */}
                <Box sx={{ ml: 'auto' }}>
                  <input
                    type="file"
                    ref={fileImportRef}
                    hidden
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleImportDocument}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => fileImportRef.current?.click()}
                    startIcon={<UploadFileOutlinedIcon fontSize="small" />}
                    sx={{
                      fontSize: '0.78rem',
                      textTransform: 'none',
                      borderRadius: '8px',
                      borderColor: '#E5E7EB',
                      color: '#374151',
                      py: 0.4,
                      px: 1.2,
                      fontWeight: 600,
                      backgroundColor: '#FFFFFF',
                      '&:hover': {
                        borderColor: '#D1D5DB',
                        backgroundColor: 'background.default',
                      },
                    }}
                  >
                    Importar PDF / Word
                  </Button>
                </Box>
              </Box>

              {/* Área editable de Tiptap */}
              <Box
                sx={{
                  minHeight: 180,
                  maxHeight: 320,
                  overflowY: 'auto',
                  p: 2,
                  fontSize: '0.88rem',
                  lineHeight: 1.6,
                  color: '#1F2937',
                  backgroundColor: '#FFFFFF',
                  '& .tiptap': {
                    outline: 'none',
                    minHeight: '140px',
                  },
                  '& .tiptap p.is-editor-empty:first-child::before': {
                    content: '"Escribe las instrucciones detalladas de la actividad aquí..."',
                    color: '#9CA3AF',
                    float: 'left',
                    pointerEvents: 'none',
                    height: 0,
                  },
                  '& table': {
                    width: '100%',
                    borderCollapse: 'collapse',
                    margin: '12px 0',
                  },
                  '& th, & td': {
                    border: '1px solid #D1D5DB',
                    padding: '8px',
                    textAlign: 'left',
                  },
                  '& th': {
                    backgroundColor: '#F3F4F6',
                    fontWeight: 700,
                  },
                  '& ul, & ol': {
                    paddingLeft: '24px',
                    margin: '8px 0',
                  },
                  '& hr': {
                    border: 'none',
                    borderTop: '1px solid #E5E7EB',
                    margin: '16px 0',
                  },
                  '& a': {
                    color: '#2563EB',
                    textDecoration: 'underline',
                  },
                }}
              >
                <EditorContent editor={editor} />
              </Box>

              {/* Barra inferior del editor */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: '8px 14px',
                  backgroundColor: '#FFFFFF',
                  borderTop: '1px solid #F3F4F6',
                }}
              >
                <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem' }}>
                  El alumno verá el contenido con este mismo formato.
                </Typography>
                <Typography variant="caption" sx={{ color: '#9CA3AF', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                  Ctrl+B · Ctrl+I · Ctrl+U
                </Typography>
              </Box>
            </Box>

            {errors.descripcion_html && (
              <Typography variant="caption" sx={{ color: errorColor, display: 'block', mt: 0.5, fontSize: '0.75rem' }}>
                {errors.descripcion_html.message || 'Este campo es requerido'}
              </Typography>
            )}
          </Box>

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
    </LocalizationProvider>
  );
};
