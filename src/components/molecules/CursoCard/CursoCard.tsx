import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  Box,
  Typography,
  Chip,
  IconButton,
  Button,
  Stack,
  Divider,
  Collapse,
  Switch,
  Tooltip,
  Checkbox,
  LinearProgress,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  type SxProps,
  type Theme,
} from '@mui/material';

// Iconos MUI
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

import { AgregarElementoDialog } from '../Dialogs/AgregarElementoDialog/AgregarElementoDialog';
import { AgregarVideoDialog, type VideoElementoData } from '../Dialogs/AgregarVideoDialog/AgregarVideoDialog';
import { ConfirmDialog } from '../Dialogs/ConfirmDialog/ConfirmDialog';
import { ConfigurarPruebaCompetenciasDialog, type ConfiguracionPruebaData } from '../Dialogs/ConfigurarPruebaCompetenciasDialog/ConfigurarPruebaCompetenciasDialog';
import type { Curso, ViewMode, ModulosResponse, RecursosResponse } from '../../../types/Cursos.interface';
import { GetCursoContenido } from '../../../services/CursosService';
import { LoadingDialog } from '../Dialogs/LoadingDialog/LoadingDialog';
import { ModuleItem } from './ModuleItem';
import { VistaPreviaModulosRecursosDialog } from '../Dialogs/VistaPreviaModulosRecursosDialog/VistaPreviaModulosRecursosDialog';
import { AppRoutingPaths } from '@constants';

interface CourseCardProps {
  data: Curso;
  viewMode?: ViewMode;
  isExpanded?: boolean;
  onToggleExpand?: (isExpanded: boolean) => void;
  onView?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onAddModule?: () => void;
  onUnpublish?: () => void;
  onDownload?: () => void;
  onAddElement?: (moduleId: string | number, elementData: any) => void;
  onConfigureInitialCompetency?: () => void;
  onConfigureFinalCompetency?: () => void;
  onSaveCompetency?: (data: ConfiguracionPruebaData) => void;
}

interface StatusChipProps {
  label: string;
  styles?: SxProps<Theme>;
  variant?: 'outlined' | 'filled';
}

export const CursoCard: React.FC<CourseCardProps> = ({
  data,
  viewMode = 'grid',
  isExpanded = false,
  onToggleExpand,
  onView,
  onEdit,
  onDuplicate,
  onAddModule,
  onUnpublish,
  onDownload,
  onAddElement,
  onConfigureInitialCompetency,
  onConfigureFinalCompetency,
  onSaveCompetency
}) => {
  const navigate = useNavigate();

  // Estado para el menú de opciones del header
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(menuAnchorEl);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchorEl(null);
  };
  // Estado para controlar qué módulo tiene abierto el diálogo de "Agregar elemento"
  const [activeModuleForAdd, setActiveModuleForAdd] = useState<ModulosResponse | null>(null);

  // Estado para el diálogo de Configurar Prueba de Competencias
  const [competencyDialogType, setCompetencyDialogType] = useState<'inicial' | 'final' | null>(null);

  // Estado para controlar la apertura individual de N módulos
  const [expandedModules, setExpandedModules] = useState<Record<string | number, boolean>>({});

  // Estado para controlar la apertura de Elementos audiovisuales
  const [isAudioVisualExpanded, setIsAudioVisualExpanded] = useState<boolean>(true);
  const [openAgregarVideoDialog, setOpenAgregarVideoDialog] = useState<boolean>(false);
  const [selectedVideoToEdit, setSelectedVideoToEdit] = useState<VideoElementoData | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<VideoElementoData | null>(null);
  const [openPreviewDialog, setOpenPreviewDialog] = useState<boolean>(false);
  const [previewModuleId, setPreviewModuleId] = useState<number | null>(null);
  const [previewResource, setPreviewResource] = useState<RecursosResponse | null>(null);
  const [videosAudioVisuales, setVideosAudioVisuales] = useState<VideoElementoData[]>([
    {
      id: 1,
      titulo: 'Video introductorio',
      enlaceVimeo: 'https://vimeo.com/...',
      formato: 'MP4',
    },
  ]);

  const isMandatory = true; // Falta traer el valor real desde la API para determinar si es obligatorio o no

  const [idCurso, setIdCurso] = useState<number | null>(
    isExpanded ? (data.id_curso ?? null) : null
  );

  useEffect(() => {
    if (isExpanded && data.id_curso) {
      setIdCurso(data.id_curso);
    }
  }, [isExpanded, data.id_curso]);

  const { modulos, recursosPorModulo, lecciones, isSuccess, isLoading: isCursoContenidoLoading } = GetCursoContenido(idCurso ?? 0, {
      enabled: !!idCurso,
  });

  const handleExpandToggle = useCallback((nextExpanded?: boolean) => {
    const targetExpanded = nextExpanded !== undefined ? nextExpanded : !isExpanded;
    if (targetExpanded) {
      setIdCurso(data.id_curso ?? null);
    }
    onToggleExpand?.(targetExpanded);
  }, [data.id_curso, isExpanded, onToggleExpand]);

  const toggleModuleCollapse = useCallback((moduleId: string | number) => {
    setExpandedModules((prev) => {
      const isCurrentlyExpanded = prev[moduleId];
      if (isCurrentlyExpanded) {
        return {
          ...prev,
          [moduleId]: false
        };
      } else {
        return {
          [moduleId]: true
        };
      }
    });
  }, []);

  useEffect(() => {
    if (isSuccess && modulos.length > 0) {
      setExpandedModules((prev) => {
        const hasExpanded = Object.values(prev).some(Boolean);
        if (!hasExpanded) {
          return { [modulos[0].id_modulo]: true };
        }
        return prev;
      });
    }
  }, [isSuccess, modulos]);

  const handleViewClick = () => {
    setIdCurso(data.id_curso ?? null);
    onToggleExpand?.(true);
    onView?.();
  };

  const handlePreviewClick = () => {
    setIdCurso(data.id_curso ?? null);
    setPreviewModuleId(null);
    setPreviewResource(null);
    setOpenPreviewDialog(true);
  }

  const handleModulePreviewClick = (moduleId?: number) => {
    // setIdCurso(data.id_curso ?? null);
    setPreviewModuleId(moduleId ?? null);
    setPreviewResource(null);
    setOpenPreviewDialog(true);
  }

  const handleResourcePreviewClick = (resource: RecursosResponse, moduleId: number) => {
    setPreviewModuleId(moduleId);
    setPreviewResource(resource);
    setOpenPreviewDialog(true);
  }

  const handleClosePreviewClick = () => {
    setOpenPreviewDialog(false);
    setPreviewResource(null);
  }

  const handleGetModuleContent = (moduleId: string | number) => {
    toggleModuleCollapse(moduleId);
  };

  const handleOpenAddDialog = (module: ModulosResponse) => {
    const idLeccion = lecciones.find((leccion) => leccion.idModulo === module.id_modulo)?.idLeccion ?? null;
    
    setActiveModuleForAdd({...module, id_leccion: idLeccion});
  };

  const handleOpenAddVideo = () => {
    setSelectedVideoToEdit(null);
    setOpenAgregarVideoDialog(true);
  };

  const handleEditVideo = (video: VideoElementoData) => {
    setSelectedVideoToEdit(video);
    setOpenAgregarVideoDialog(true);
  };

  const handleCloseVideoDialog = () => {
    setOpenAgregarVideoDialog(false);
    setSelectedVideoToEdit(null);
  };

  const handleSaveVideo = (videoData: VideoElementoData) => {
    if (selectedVideoToEdit) {
      setVideosAudioVisuales((prev) =>
        prev.map((v) => (v.id === selectedVideoToEdit.id ? { ...v, ...videoData } : v))
      );
    } else {
      setVideosAudioVisuales((prev) => [...prev, videoData]);
    }
    handleCloseVideoDialog();
  };

  const handleDeleteVideo = (video: VideoElementoData) => {
    setVideoToDelete(video);
  };

  const handleConfirmDeleteVideo = () => {
    if (videoToDelete) {
      setVideosAudioVisuales((prev) => prev.filter((v) => v.id !== videoToDelete.id));
      setVideoToDelete(null);
    }
  };

  const handleViewVideo = (video: VideoElementoData) => {
    if (video.enlaceVimeo && video.enlaceVimeo !== 'https://vimeo.com/...') {
      window.open(video.enlaceVimeo, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCloseAddDialog = () => {
    setActiveModuleForAdd(null);
  };

  const handleSaveElement = (elementData: any) => {
    if (activeModuleForAdd) {
      onAddElement?.(activeModuleForAdd.id_modulo, elementData);
    }
    handleCloseAddDialog();
  };

  const handleEditarModulo = (module: ModulosResponse) => {
    navigate(AppRoutingPaths.EDITAR_MODULO.replace(':id', String(module.id_modulo)));
  };

  const handleOpenCompetencyDialog = (tipo: 'inicial' | 'final') => {
    setCompetencyDialogType(tipo);
    if (tipo === 'inicial') {
      onConfigureInitialCompetency?.();
    } else {
      onConfigureFinalCompetency?.();
    }
  };

  const handleCloseCompetencyDialog = () => {
    setCompetencyDialogType(null);
  };

  const handleSaveCompetency = (competencyData: ConfiguracionPruebaData) => {
    onSaveCompetency?.(competencyData);
    setCompetencyDialogType(null);
  };

  // Helper para renderizar los iconos según tipo de ítem
  const renderItemIcon = (type?: string) => {
    switch (type) {
      case 'assignment':
        return <AssignmentOutlinedIcon sx={{ color: '#7C3AED', fontSize: 18 }} />;
      case 'forum':
        return <ChatBubbleOutlineIcon sx={{ color: '#0284C7', fontSize: 18 }} />;
      case 'quiz':
        return <QuizOutlinedIcon sx={{ color: '#D97706', fontSize: 18 }} />;
      case 'article':
      default:
        return <ArticleOutlinedIcon sx={{ color: '#D97706', fontSize: 18 }} />;
    }
  };

  const StatusChip: React.FC<StatusChipProps> = ({
    label,
    styles,
    variant = 'outlined'
  }) => (
    <Chip
      label={label}
      size="small"
      variant={variant}
      sx={{...styles, fontSize: '0.75rem', fontWeight: 500, borderRadius: '12px', height: '20px'}}
    />
  );

  const headerAcordion = () => (
    <>
      <Box
        sx={{
          p: 1,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justify: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          borderBottom: isExpanded ? '1px solid #F3F4F6' : 'none'
        }}
      >
        {/* Lado izquierdo */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Checkbox size="small" sx={{ p: 0, color: '#D1D5DB', '&.Mui-checked': { color: '#2563EB' } }} />

          <IconButton size="small" onClick={() => handleExpandToggle()} sx={{ color: '#9CA3AF', p: 0.5 }}>
            {isExpanded ? <KeyboardArrowDownIcon sx={{ fontSize: 20 }} /> : <KeyboardArrowRightIcon sx={{ fontSize: 20 }} />}
          </IconButton>

          <Chip
            label={`#ID-${data.id_curso}`}
            size="small"
            sx={{
              backgroundColor: '#EAEAEA',
              color: '#555555',
              fontWeight: 700,
              fontSize: '0.75rem',
              borderRadius: '8px',
              height: '32px',
              px: 0.5,
              fontFamily: 'monospace'
            }}
          />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#111827', lineHeight: 1.2, fontSize: '0.95rem' }}>
              {data?.titulo || ''}
            </Typography>

            <Stack direction="row" spacing={0.5} alignItems="center">
              <PersonOutlineIcon sx={{ fontSize: 15, color: '#9CA3AF' }} />
              <Typography variant="caption" sx={{ color: '#9CA3AF', fontSize: '0.8rem' }}>
                {'No asignado'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.3 }}>
              <LinearProgress
                variant="determinate"
                value={100}
                sx={{
                  width: 100,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: '#E5E7EB',
                  '& .MuiLinearProgress-bar': { backgroundColor: '#C2410C', borderRadius: 2 }
                }}
              />
              <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                {data?.total_modulos || '0'} mód.
              </Typography>
            </Stack>
          </Box>
        </Stack>

        {/* Lado derecho */}
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ ml: 'auto' }}>
          <StatusChip 
            label={'Ene-Jun 2026'} // Falta traer el periodo real desde la API
            styles={{ backgroundColor: '#F3F4F6', color: '#4B5563' }}
            variant="filled"
          />

          <StatusChip
            label={'Obligatorio'} // Falta traer el valor real desde la API
            styles={{ borderColor: '#BFDBFE', color: '#2563EB', backgroundColor: '#EFF6FF' }}
          />

          <StatusChip
            label={data?.estado_curso || 'Publicado'}
            styles={{ borderColor: '#BBF7D0', color: '#16A34A', backgroundColor: '#F0FDF4', mr: 1 }}
          />
          
          <Tooltip title="Vista previa" arrow placement="top">
            <IconButton
              size="small"
              onClick={handlePreviewClick}
              sx={{
                width: '32px',
                height: '32px',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                color: '#6B7280',
                '&:hover': {
                  backgroundColor: 'background.default',
                  borderColor: '#D1D5DB',
                },
              }}
            >
              <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>

          <Button
            variant="outlined"
            size="small"
            startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
            onClick={onEdit}
            sx={{
              background: 'transparent',
              borderColor: '#E5E7EB',
              color: '#6B7280',
              textTransform: 'none',
              borderRadius: '8px',
              height: '32px',
              fontSize: '0.8rem',
              px: 1.5,
              '&:hover': {
                backgroundColor: 'background.default',
                borderColor: '#D1D5DB',
              },
            }}
          >
            Editar
          </Button>

          <IconButton
            size="small"
            onClick={handleOpenMenu}
            aria-label="Más opciones"
            aria-controls={isMenuOpen ? 'curso-header-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={isMenuOpen ? 'true' : undefined}
            sx={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              color: '#4B5563',
              backgroundColor: isMenuOpen ? '#F3F4F6' : 'transparent',
              '&:hover': {
                backgroundColor: '#F3F4F6',
              },
            }}
          >
            <MoreHorizIcon sx={{ fontSize: 18 }} />
          </IconButton>

          <Menu
            id="curso-header-menu"
            anchorEl={menuAnchorEl}
            open={isMenuOpen}
            onClose={handleCloseMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                elevation: 0,
                sx: {
                  mt: 1,
                  minWidth: 210,
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0px 10px 25px -5px rgba(0, 0, 0, 0.08), 0px 4px 10px -2px rgba(0, 0, 0, 0.04)',
                  py: 0.5,
                },
              },
            }}
          >
            <MenuItem
              onClick={() => {
                handleCloseMenu();
                onUnpublish?.();
              }}
              sx={{ py: 1, px: 2 }}
            >
              <ListItemIcon sx={{ minWidth: '32px !important', color: '#6B7280' }}>
                <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} />
              </ListItemIcon>
              <ListItemText
                primary="Despublicar materia"
                slotProps={{ primary: { sx: { fontSize: '0.875rem', color: '#1F2937' } } }}
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                handleCloseMenu();
                onAddModule?.();
              }}
              sx={{ py: 1, px: 2 }}
            >
              <ListItemIcon sx={{ minWidth: '32px !important', color: '#6B7280' }}>
                <AddIcon sx={{ fontSize: 18 }} />
              </ListItemIcon>
              <ListItemText
                primary="Agregar módulo"
                slotProps={{ primary: { sx: { fontSize: '0.875rem', color: '#1F2937' } } }}
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                handleCloseMenu();
                onDuplicate?.();
              }}
              sx={{ py: 1, px: 2 }}
            >
              <ListItemIcon sx={{ minWidth: '32px !important', color: '#6B7280' }}>
                <ContentCopyOutlinedIcon sx={{ fontSize: 18 }} />
              </ListItemIcon>
              <ListItemText
                primary="Duplicar"
                slotProps={{ primary: { sx: { fontSize: '0.875rem', color: '#1F2937' } } }}
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                handleCloseMenu();
                onDownload?.();
              }}
              sx={{ py: 1, px: 2 }}
            >
              <ListItemIcon sx={{ minWidth: '32px !important', color: '#6B7280' }}>
                <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
              </ListItemIcon>
              <ListItemText
                primary="Descargar"
                slotProps={{ primary: { sx: { fontSize: '0.875rem', color: '#1F2937' } } }}
              />
            </MenuItem>
          </Menu>
        </Stack>
      </Box>
    </>
  );


  // ==========================================
  // RENDER: VISTA DESPLEGADA COMPLETA (FULL DETAIL)
  // ==========================================
  const renderExpandedDetailView = () => (
    <>
      <Paper
      elevation={0}
      sx={{
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        width: '100%',
        mb: 2
      }}
    >
      {/* Header Expandido */}
      {
        headerAcordion()
      }
      {/* Contenido Completo del Detalle */}
      <Box sx={{ p: 2.5, backgroundColor: '#FAFAFA' }}>
        {/* Información de la Materia */}
        <Box sx={{ mb: 2.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <InfoOutlinedIcon sx={{ fontSize: 16, color: '#6B7280' }} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#6B7280', letterSpacing: '0.5px' }}>
                INFORMACIÓN DE LA MATERIA
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: '#9CA3AF', fontWeight: 600, fontSize: '0.7rem' }}>
              FIJO · NO EDITABLE
            </Typography>
          </Stack>

          <Paper elevation={0} sx={{ p: 2, borderRadius: '12px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}>
            <Typography 
              variant="body2" 
              sx={{ color: '#6B7280', fontSize: '0.875rem' }}
              dangerouslySetInnerHTML={{ __html: '<b>Esta información de donde se obtiene?</b>' }}
            />
          </Paper>
        </Box>

        {/* Pruebas de Competencias */}
        <Box sx={{ mb: 2.5 }}>
          <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mb: 1.5 }}>
            <TrackChangesOutlinedIcon sx={{ fontSize: 16, color: '#6B7280' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#6B7280', letterSpacing: '0.5px' }}>
              PRUEBAS DE COMPETENCIAS
            </Typography>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 2,
            }}
          >
            {/* Prueba de competencias inicial */}
            <Paper
              elevation={0}
              sx={{
                p: 1.5,
                px: 2,
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                <TrackChangesOutlinedIcon sx={{ fontSize: 20, color: '#9CA3AF', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      color: '#111827',
                      fontSize: '0.85rem',
                      lineHeight: 1.3,
                    }}
                  >
                    Prueba de competencias inicial
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#9CA3AF',
                      fontSize: '0.75rem',
                      display: 'block',
                      lineHeight: 1.2,
                    }}
                  >
                    Sin configurar
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="outlined"
                size="small"
                startIcon={<AddIcon sx={{ fontSize: '14px !important' }} />}
                onClick={() => handleOpenCompetencyDialog('inicial')}
                sx={{
                  flexShrink: 0,
                  borderColor: '#E5E7EB',
                  color: '#4B5563',
                  textTransform: 'none',
                  borderRadius: '8px',
                  height: '30px',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  px: 1.5,
                  backgroundColor: '#FFFFFF',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: 'background.default',
                    borderColor: '#D1D5DB',
                  },
                }}
              >
                Configurar
              </Button>
            </Paper>

            {/* Prueba de competencias final */}
            <Paper
              elevation={0}
              sx={{
                p: 1.5,
                px: 2,
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                <TrackChangesOutlinedIcon sx={{ fontSize: 20, color: '#9CA3AF', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      color: '#111827',
                      fontSize: '0.85rem',
                      lineHeight: 1.3,
                    }}
                  >
                    Prueba de competencias final
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#9CA3AF',
                      fontSize: '0.75rem',
                      display: 'block',
                      lineHeight: 1.2,
                    }}
                  >
                    Sin configurar
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="outlined"
                size="small"
                startIcon={<AddIcon sx={{ fontSize: '14px !important' }} />}
                onClick={() => handleOpenCompetencyDialog('final')}
                sx={{
                  flexShrink: 0,
                  borderColor: '#E5E7EB',
                  color: '#4B5563',
                  textTransform: 'none',
                  borderRadius: '8px',
                  height: '30px',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  px: 1.5,
                  backgroundColor: '#FFFFFF',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: 'background.default',
                    borderColor: '#D1D5DB',
                  },
                }}
              >
                Configurar
              </Button>
            </Paper>
          </Box>
        </Box>

        {/* RENDEREADO DINÁMICO DE N MÓDULOS */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: '8px',
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            overflow: 'hidden'
          }}
        >
          {modulos.map((module, index) => {
            const isModuleExpanded = expandedModules[module.id_modulo] ?? false;
            const isLastModule = index === modulos.length - 1;

            return (
              <Box 
                key={module.id_modulo} 
                sx={{ 
                  borderBottom: isLastModule ? 'none' : '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF'
                }}
              >
                {/* 1. HEADER DEL MÓDULO */}
                <Box
                  sx={{
                    p: 1.5,
                    px: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Stack 
                    direction="row" 
                    spacing={1} 
                    alignItems="center" 
                    onClick={() => handleGetModuleContent(module.id_modulo)} 
                    sx={{ cursor: 'pointer', flexGrow: 1 }}
                  >
                    {isModuleExpanded ? (
                      <KeyboardArrowDownIcon sx={{ color: '#6B7280', fontSize: 20 }} />
                    ) : (
                      <KeyboardArrowRightIcon sx={{ color: '#6B7280', fontSize: 20 }} />
                    )}
                    <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#111827', fontSize: '0.9rem' }}>
                      {module.titulo}
                    </Typography>
                  </Stack>

                  {/* Badges y Botones de Acción */}
                  <Stack direction="row" spacing={1} alignItems="center">
                    {
                      /*
                      Falta traer el status real del módulo desde la API para determinar si es "Publicado", "Borrador", etc. Por ahora se usa un valor mock.
                      */
                    }
                    <Chip 
                      label={'Publicado'} 
                      size="small" 
                      sx={{ 
                        backgroundColor: '#10B981', 
                        color: '#FFFFFF', 
                        fontWeight: 600, 
                        height: '24px', 
                        fontSize: '0.75rem',
                        mr: 1
                      }} 
                    />
                    
                    {/* Botones cuadrados con borde como en la imagen */}
                    <Tooltip title="Editar módulo" arrow>
                      <IconButton onClick={() => handleEditarModulo(module)} size="small" sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}>
                        <EditOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Duplicar módulo" arrow>
                      <IconButton size="small" sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}>
                        <ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Descargar módulo" arrow>
                      <IconButton size="small" sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}>
                        <FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Publicar módulo" arrow>
                      <IconButton size="small" sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}>
                        <CloudUploadOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Ver módulo" arrow>
                      <IconButton 
                        size="small" 
                        onClick={() => handleModulePreviewClick(module.id_modulo)}
                        sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}
                      >
                        <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>

                {/* 2. BARRA DE ACCIONES (Siempre visible, alineada al texto) */}
                <Box 
                  sx={{ 
                    px: 2, 
                    py: 1, 
                    pl: 4.5, // Indentado para esquivar el icono del chevron
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    borderTop: '1px solid #F4F3F0',
                    background: 'rgb(249, 248, 246)'
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Typography variant="caption" sx={{ fontSize: '12px', fontWeight: 500, color: '#767470', letterSpacing: '0.5px' }}>
                      ACCIONES DEL MÓDULO
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddIcon sx={{ fontSize: '16px !important' }}/>}
                      onClick={() => handleOpenAddDialog(module)}
                      sx={{ 
                        backgroundColor: '#111827', 
                        color: '#FFF', 
                        borderRadius: '4px', 
                        textTransform: 'none', 
                        fontSize: '0.75rem', 
                        fontWeight: 400,                        
                        boxShadow: 'none',
                        height: '24px',
                        '&:hover': { backgroundColor: '#374151', boxShadow: 'none' } 
                      }}
                    >
                      Agregar elemento
                    </Button>
                  </Stack>

                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="caption" sx={{ color: '#9CA3AF', fontSize: '0.75rem' }}>
                      Marcar como obligatorio
                    </Typography>
                      {
                        /*
                          Falta traer el valor real desde la API para determinar si el módulo es obligatorio o no. Por ahora se usa un valor mock.
                        */
                      }
                    <Switch size="small" defaultChecked={true} sx={{ transform: 'scale(0.9)' }} />
                  </Stack>
                </Box>

                {/* 3. CONTENIDO COLAPSABLE (Solo oculta los items) */}
                <Collapse in={isModuleExpanded}>
                  <Box sx={{ p: 2, pl: 4.5, pt: 0, backgroundColor: '#FFFFFF' }}>
                    <Stack spacing={2} sx={{ mt: 2 }}>
                      {Object.entries(recursosPorModulo[module.id_modulo] ?? {}).map(([tipoRecurso, recursos]) => (
                        <Box key={tipoRecurso}>
                          {/* Encabezado del tipo de recurso (una sola vez) */}
                          <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mb: 0.8 }}>
                            {renderItemIcon(tipoRecurso)}
                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#6B7280', letterSpacing: '0.5px' }}>
                              {tipoRecurso}
                            </Typography>
                          </Stack>

                          {/* Recursos del tipo */}
                          <Stack spacing={1}>
                            {recursos.map((item) => (
                              <ModuleItem
                                key={item.id_recurso}
                                title={item.titulo}
                                item={item}
                                moduloId={module.id_modulo}
                                onView={handleResourcePreviewClick}
                              />
                            ))}
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </Collapse>
              </Box>
            );
          })}
          
          {/* SECCIÓN ELEMENTOS AUDIOVISUALES */}
          <Box
            sx={{
              borderTop: modulos.length > 0 ? '1px solid #E5E7EB' : 'none',
              backgroundColor: '#FFFFFF',
            }}
          >
            {/* 1. HEADER ELEMENTOS AUDIOVISUALES */}
            <Box
              sx={{
                p: 1.5,
                px: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                onClick={() => setIsAudioVisualExpanded((prev) => !prev)}
                sx={{ cursor: 'pointer', flexGrow: 1 }}
              >
                {isAudioVisualExpanded ? (
                  <KeyboardArrowDownIcon sx={{ color: '#6B7280', fontSize: 20 }} />
                ) : (
                  <KeyboardArrowRightIcon sx={{ color: '#6B7280', fontSize: 20 }} />
                )}
                <PlayCircleOutlineIcon sx={{ color: '#C026D3', fontSize: 18 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#111827', fontSize: '0.9rem' }}>
                  Elementos audiovisuales
                </Typography>
              </Stack>

              <Typography variant="caption" sx={{ color: '#9CA3AF', fontWeight: 600, fontSize: '0.7rem' }}>
                FIJO · NO EDITABLE
              </Typography>
            </Box>

            {/* 2. BARRA DE ACCIONES */}
            <Box
              sx={{
                px: 2,
                py: 1,
                pl: 4.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid #F4F3F0',
                background: 'rgb(249, 248, 246)',
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontSize: '11px', fontWeight: 600, color: '#767470', letterSpacing: '0.5px' }}
              >
                VIDEOS DEL CURSO — SE MUESTRAN A LOS ALUMNOS JUNTO CON LOS MÓDULOS
              </Typography>

              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />}
                onClick={handleOpenAddVideo}
                sx={{
                  backgroundColor: '#111827',
                  color: '#FFF',
                  borderRadius: '4px',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 400,
                  boxShadow: 'none',
                  height: '24px',
                  '&:hover': { backgroundColor: '#374151', boxShadow: 'none' },
                }}
              >
                Agregar elemento
              </Button>
            </Box>

            {/* 3. CONTENIDO COLAPSABLE */}
            <Collapse in={isAudioVisualExpanded}>
              <Box sx={{ p: 2, pl: 4.5, pt: 1.5, pb: 2, backgroundColor: '#FFFFFF' }}>
                {videosAudioVisuales.length === 0 ? (
                  <Typography variant="body2" sx={{ color: '#9CA3AF', fontStyle: 'italic', fontSize: '0.825rem', py: 1 }}>
                    No hay elementos audiovisuales. Haz clic en "Agregar elemento" para registrar un video.
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {videosAudioVisuales.map((video) => (
                      <Paper
                        key={video.id}
                        elevation={0}
                        sx={{
                          p: 1.2,
                          px: 2,
                          borderRadius: '8px',
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PlayCircleOutlineIcon sx={{ fontSize: 18, color: '#C026D3' }} />
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#1F2937', fontSize: '0.875rem' }}>
                            {video.titulo}
                          </Typography>
                          <Box
                            component="span"
                            sx={{
                              backgroundColor: '#F3F4F6',
                              color: '#6B7280',
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              borderRadius: '4px',
                              px: 0.8,
                              py: 0.2,
                              lineHeight: 1,
                            }}
                          >
                            {video.formato || 'MP4'}
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Tooltip title="Fijo · No editable" arrow>
                            <Box sx={{ display: 'flex', alignItems: 'center', mr: 0.5 }}>
                              <LockOutlinedIcon sx={{ fontSize: 15, color: '#9CA3AF' }} />
                            </Box>
                          </Tooltip>

                          <Divider orientation="vertical" flexItem sx={{ height: 16, my: 'auto', mr: 0.5, borderColor: '#E5E7EB' }} />

                          <Tooltip title="Ver video" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleViewVideo(video)}
                              sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}
                            >
                              <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleEditVideo(video)}
                              sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}
                            >
                              <EditOutlinedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Descargar" arrow>
                            <IconButton size="small" sx={{ p: '4px', color: '#9CA3AF', '&:hover': { backgroundColor: '#F3F4F6' } }}>
                              <FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteVideo(video)}
                              sx={{ p: '4px', color: '#EF4444', '&:hover': { backgroundColor: '#FEE2E2' } }}
                            >
                              <DeleteOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Box>
            </Collapse>
          </Box>
        </Paper>
      </Box>

      {/* DIÁLOGO ÚNICO COMPARTIDO PARA CUALQUIER MÓDULO */}
      <AgregarElementoDialog
        open={Boolean(activeModuleForAdd)}
        onClose={handleCloseAddDialog}
        onSave={handleSaveElement}
        modulo={activeModuleForAdd}
      />
      <ConfigurarPruebaCompetenciasDialog
        open={Boolean(competencyDialogType)}
        tipoPrueba={competencyDialogType}
        cursoTitulo={data?.titulo || 'Fundamentos de Administración'}
        onClose={handleCloseCompetencyDialog}
        onSave={handleSaveCompetency}
      />
      {/* DIÁLOGO AGREGAR / EDITAR VIDEO DE ELEMENTOS AUDIOVISUALES */}
      <AgregarVideoDialog
        open={openAgregarVideoDialog}
        onClose={handleCloseVideoDialog}
        onSave={handleSaveVideo}
        initialData={selectedVideoToEdit}
      />
      {/* DIÁLOGO CONFIRMAR ELIMINACIÓN DE VIDEO */}
      <ConfirmDialog
        isOpen={Boolean(videoToDelete)}
        textoAccion="Eliminar video"
        textoConfirmacion={`¿Estás seguro de que deseas eliminar el video "${videoToDelete?.titulo || ''}"?`}
        onClose={() => setVideoToDelete(null)}
        onConfirm={handleConfirmDeleteVideo}
      />
      </Paper>
      <VistaPreviaModulosRecursosDialog
        open={openPreviewDialog}
        onClose={handleClosePreviewClick}
        cursoData={data}
        modulosData={modulos}
        recursosData={recursosPorModulo}
        type={previewResource ? 'recurso' : previewModuleId === null ? 'curso' : 'modulo'}
        initialModuleId={previewModuleId}
        initialResource={previewResource}
        isLoading={isCursoContenidoLoading}
      />
      <LoadingDialog isOpen={isCursoContenidoLoading && !openPreviewDialog} />
    </>
  );

  // SI ESTÁ EXPANDIDO: Muestra la vista horizontal extendida
  if (isExpanded) {
    return renderExpandedDetailView();
  }

  // ==========================================
  // RENDER 1: VISTA EN CUADRÍCULA (GRID CARD)
  // ==========================================
  if (viewMode === 'grid') {
    return (
      <>
        <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: '20px',
          border: '1px solid',
          borderColor: '#E5E7EB',
          backgroundColor: '#FFFFFF',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 2,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: '#D1D5DB',
            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.03)'
          }
        }}
      >
        {/* Fila Superior: Badge ID + Tag Obligatorio */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Chip
            label={`#ID-${data.id_curso}`}
            size="small"
            sx={{
              backgroundColor: '#EAEAEA',
              color: '#555555',
              fontWeight: 700,
              fontSize: '0.75rem',
              borderRadius: '8px',
              height: '30px',
              px: 0.5,
              fontFamily: 'monospace'
            }}
          />
          {
            // Falta traer el valor real desde la API para determinar si es obligatorio o no
          }
          {isMandatory && (
            <Chip
              label="Obligatorio"
              size="small"
              variant="outlined"
              sx={{
                borderColor: '#BFDBFE',
                color: '#2563EB',
                backgroundColor: '#EFF6FF',
                fontSize: '0.75rem',
                fontWeight: 500,
                borderRadius: '12px',
                height: '24px'
              }}
            />
          )}
        </Stack>

        {/* Fila Central: Título y Autor */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: '#111827', fontSize: '1rem', lineHeight: 1.3 }}
          >
            {data.titulo}
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <PersonOutlineIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
            <Typography variant="body2" sx={{ color: '#9CA3AF', fontSize: '0.825rem' }}>
              {data.profesor_nombre || 'No asignado'}
            </Typography>
          </Stack>
        </Box>

        {
          /* Fila de Badges de Estatus 
            Falta traer los valores reales desde la API para determinar el estado del curso y los conteos de publicados, borradores y sin publicar.
          */
        }
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          {/* {data.publishedCount !== undefined && (
            <Chip label={`${data.publishedCount} publicados`} size="small" variant="outlined" sx={{ borderColor: '#BBF7D0', color: '#16A34A', backgroundColor: '#F0FDF4', fontSize: '0.75rem', fontWeight: 600, borderRadius: '12px', height: '24px' }} />
          )}
          {data.draftCount !== undefined && (
            <Chip label={`${data.draftCount} borrador`} size="small" variant="outlined" sx={{ borderColor: '#E5E7EB', color: '#6B7280', backgroundColor: 'background.default', fontSize: '0.75rem', fontWeight: 500, borderRadius: '12px', height: '24px' }} />
          )}
          {data.unpublishedCount !== undefined && (
            <Chip label={`${data.unpublishedCount} sin publicar`} size="small" variant="outlined" sx={{ borderColor: '#FECDD3', color: '#E11D48', backgroundColor: '#FFF1F2', fontSize: '0.75rem', fontWeight: 500, borderRadius: '12px', height: '24px' }} />
          )} */}
        </Stack>

        <Divider sx={{ my: 0.5, borderColor: '#F3F4F6' }} />

        {/* Fila Inferior: Conteo de Módulos + Botones de Acción */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" sx={{ color: '#6B7280', fontWeight: 500, fontSize: '0.875rem', fontFamily: 'monospace' }}>
            {data?.total_modulos || '0'} módulos.
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="outlined"
              size="small"
              startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
              onClick={onEdit}
              sx={{ borderColor: '#E5E7EB', color: '#6B7280', textTransform: 'none', borderRadius: '10px', px: 1.5, height: '32px', fontSize: '0.8rem', fontWeight: 500, '&:hover': { borderColor: '#D1D5DB', backgroundColor: 'background.default' } }}
            >
              Editar
            </Button>

            <Button
              variant="outlined"
              size="small"
              endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
              onClick={handleViewClick}
              sx={{ borderColor: '#E5E7EB', color: '#4B5563', textTransform: 'none', borderRadius: '10px', px: 1.5, height: '32px', fontSize: '0.8rem', fontWeight: 500, '&:hover': { borderColor: '#D1D5DB', backgroundColor: 'background.default' } }}
            >
              Ver curso
            </Button>
          </Stack>
        </Stack>
        </Paper>
        <LoadingDialog isOpen={isCursoContenidoLoading} />
      </>
    );
  }

  // ==========================================
  // RENDER 2: VISTA EN LISTA (LIST ROW)
  // ==========================================

  return (
    <>
      <Paper
      elevation={0}
      sx={{
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {/* HEADER LISTA */}
      {
        headerAcordion()
      }      

      {/* DETALLE DESPLEGABLE */}
      <Collapse in={isExpanded} timeout="auto" unmountOnExit>
        <Box sx={{ p: 2.5, backgroundColor: '#FAFAFA' }}>
          <Box sx={{ mb: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Stack direction="row" spacing={0.8} alignItems="center">
                <InfoOutlinedIcon sx={{ fontSize: 16, color: '#6B7280' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#6B7280', letterSpacing: '0.5px' }}>
                  INFORMACIÓN DE LA MATERIA
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ color: '#9CA3AF', fontWeight: 600, fontSize: '0.7rem' }}>
                FIJO · NO EDITABLE
              </Typography>
            </Stack>

            <Paper elevation={0} sx={{ p: 2, borderRadius: '12px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}>
              <Typography variant="body2" sx={{ color: '#6B7280', fontSize: '0.875rem' }}>
                {data.descripcion || ''}
              </Typography>
            </Paper>
          </Box>

          {/* <Paper elevation={0} sx={{ borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
            {modulesList.map((module, index) => {
              const isModuleExpanded = expandedModules[module.id] ?? true;
              return (
                <Box key={module.id} sx={{ borderBottom: index === modulesList.length - 1 ? 'none' : '1px solid #E5E7EB' }}>
                  <Box sx={{ p: 1.5, px: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={1} alignItems="center" onClick={() => toggleModuleCollapse(module.id)} sx={{ cursor: 'pointer', flexGrow: 1 }}>
                      {isModuleExpanded ? <KeyboardArrowDownIcon sx={{ color: '#6B7280', fontSize: 20 }} /> : <KeyboardArrowRightIcon sx={{ color: '#6B7280', fontSize: 20 }} />}
                      <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#111827', fontSize: '0.9rem' }}>
                        {module.title}
                      </Typography>
                    </Stack>
                  </Box>

                  <Collapse in={isModuleExpanded}>
                    <Box sx={{ p: 2, pl: 4.5, pt: 0 }}>
                      <Stack spacing={2} sx={{ mt: 2 }}>
                        {module.items?.map((item) => (
                          <ModuleItem key={item.id} sectionTitle={item.sectionTitle} title={item.title} format={item.format} icon={renderItemIcon(item.type)} />
                        ))}
                      </Stack>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Paper> */}
        </Box>
      </Collapse>

      <AgregarElementoDialog
        open={Boolean(activeModuleForAdd)}
        onClose={() => setActiveModuleForAdd(null)}
        onSave={(elementData) => {
          if (activeModuleForAdd) onAddElement?.(activeModuleForAdd.id_modulo, elementData);
          setActiveModuleForAdd(null);
        }}
        modulo={activeModuleForAdd}
      />
      <VistaPreviaModulosRecursosDialog 
        open={openPreviewDialog}
        onClose={handleClosePreviewClick}
        cursoData={data}
        modulosData={modulos}
        recursosData={recursosPorModulo}
        type={previewResource ? 'recurso' : previewModuleId === null ? 'curso' : 'modulo'}
        initialModuleId={previewModuleId}
        initialResource={previewResource}
        isLoading={isCursoContenidoLoading}
      />
      </Paper>
      <LoadingDialog isOpen={isCursoContenidoLoading && !openPreviewDialog} />
    </>
  );
};
