import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Avatar,
  Breadcrumbs,
  Link,
  Divider,
  Button,
} from '@mui/material';
import {
  VisibilityOutlined as EyeIcon,
  Close as CloseIcon,
  DescriptionOutlined as ContentIcon,
  AssignmentOutlined as ActivityIcon,
  ForumOutlined as ForumIcon,
  QuizOutlined as EvaluationIcon,
  LockOpenOutlined as UnlockIcon,
  NavigateNext as NavigateNextIcon,
  OpenInNew as OpenInNewIcon,
  CalendarTodayOutlined as CalendarIcon,
} from '@mui/icons-material';
import type { Curso, ModulosResponse, RecursosPorModulo, RecursosResponse } from '../../../../types/Cursos.interface';

interface VistaPreviaModulosRecursosDialogProps {
  open: boolean;
  onClose: () => void;
  cursoData: Curso;
  modulosData?: ModulosResponse[];
  recursosData?: RecursosPorModulo;
  type?: 'curso' | 'modulo' | 'recurso';
  initialModuleId?: number | null;
  initialResource?: RecursosResponse | null;
  isLoading?: boolean;
}

// Configuración de iconos y colores basados en los tipos de recursos
const getResourceConfig = (tipoNombre?: string) => {
  const normalized = (tipoNombre || '').toLowerCase();
  
  if (normalized.includes('actividad') || normalized.includes('tarea')) {
    return { label: normalized || 'Actividad', color: '#8b5cf6', bgColor: '#f5f3ff', Icon: ActivityIcon };
  }
  if (normalized.includes('foro')) {
    return { label: normalized || 'Foro', color: '#06b6d4', bgColor: '#ecfeff', Icon: ForumIcon };
  }
  if (normalized.includes('examen') || normalized.includes('evaluacion') || normalized.includes('evaluación')) {
    return { label: normalized || 'Evaluación', color: '#d97706', bgColor: '#fef3c7', Icon: EvaluationIcon };
  }
  
  return { label: normalized || 'Contenido', color: '#3b82f6', bgColor: '#eff6ff', Icon: ContentIcon };
};

const StatusBadge: React.FC<{ activo: number }> = ({ activo }) => {
  if (activo === 1) {
    return (
      <Chip
        label="Publicado"
        size="small"
        sx={{
          height: 22,
          fontSize: '0.72rem',
          fontWeight: 600,
          bgcolor: '#ecfdf5',
          color: '#15803d',
          border: '1px solid #bbf7d0',
        }}
      />
    );
  }

  return (
    <Chip
      label="Borrador"
      size="small"
      sx={{
        height: 22,
        fontSize: '0.72rem',
        fontWeight: 500,
        bgcolor: '#f8fafc',
        color: '#64748b',
        border: '1px solid #e2e8f0',
      }}
    />
  );
};

export const VistaPreviaModulosRecursosDialog: React.FC<VistaPreviaModulosRecursosDialogProps> = ({
  open,
  onClose,
  cursoData,
  modulosData = [],
  recursosData = {},
  type = 'curso',
  initialModuleId = null,
  initialResource = null,
  isLoading = false,
}) => {
  // Si el tipo es 'modulo' o 'recurso' y no se pasa ID, por defecto seleccionamos el primer módulo disponible
  const defaultModuleId = useMemo(() => {
    if (type === 'modulo' || type === 'recurso') {
      return initialModuleId ?? (modulosData.length > 0 ? modulosData[0].id_modulo : null);
    }
    return null; // En modo 'curso' inicia en la lista de módulos general
  }, [type, initialModuleId, modulosData]);

  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(defaultModuleId);
  const [selectedResource, setSelectedResource] = useState<RecursosResponse | null>(
    type === 'recurso' ? initialResource : null
  );

  useEffect(() => {
    if (open) {
      if (type === 'recurso') {
        setSelectedModuleId(initialModuleId ?? (modulosData.length > 0 ? modulosData[0].id_modulo : null));
        setSelectedResource(initialResource ?? null);
      } else if (type === 'modulo') {
        setSelectedModuleId(initialModuleId ?? (modulosData.length > 0 ? modulosData[0].id_modulo : null));
        setSelectedResource(null);
      } else {
        setSelectedModuleId(null); // Modo curso inicia sin módulo seleccionado
        setSelectedResource(null);
      }
    }
  }, [open, type, initialModuleId, initialResource, modulosData]);

  // Módulo activo seleccionado actualmente
  const activeModule = useMemo(() => {
    if (selectedModuleId === null) return undefined;
    return modulosData.find((m) => m.id_modulo === selectedModuleId);
  }, [modulosData, selectedModuleId]);

  const isResourceView = Boolean(selectedResource);
  // Si estamos en modo 'modulo' forzamos la vista de recursos si hay un módulo activo
  const isModuleView = !isResourceView && (type === 'modulo' ? true : Boolean(activeModule));

  // Obtener todos los recursos aplanados del módulo seleccionado
  const activeModuleResources = useMemo(() => {
    const targetId = type === 'modulo' ? (selectedModuleId ?? modulosData[0]?.id_modulo) : selectedModuleId;
    if (!targetId || !recursosData[targetId]) return [];
    return Object.values(recursosData[targetId]).flat();
  }, [recursosData, selectedModuleId, modulosData, type]);

  // Datos dinámicos para la cabecera
  const headerSubtitle = isResourceView && selectedResource
    ? selectedResource.titulo
    : isModuleView && activeModule
      ? activeModule.titulo
      : cursoData.titulo;
  const kpiLabel = isResourceView && selectedResource
    ? (selectedResource.tipo_recurso_nombre || 'RECURSO').toUpperCase()
    : isModuleView
      ? 'MÓDULO'
      : `CURSO · ${modulosData.length} MÓDULOS`;
  const mainTitle = isResourceView && selectedResource
    ? selectedResource.titulo
    : isModuleView && activeModule
      ? activeModule.titulo
      : cursoData.titulo;
  
  const initials = useMemo(() => {
    if (!cursoData.titulo) return 'AG';
    return cursoData.titulo
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [cursoData.titulo]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            bgcolor: '#f8fafc',
            overflow: 'hidden',
            maxHeight: '90vh',
          },
        },
      }}
    >
      {/* Top Bar del Modal */}
      <Box
        sx={{
          px: 3,
          py: 1.75,
          bgcolor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <EyeIcon sx={{ color: '#475569', fontSize: 22 }} />
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}
              >
                Vista previa
              </Typography>
              <Chip
                label="Así lo ve el alumno"
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  bgcolor: '#f1f5f9',
                  color: '#475569',
                }}
              />
            </Stack>
            <Typography
              variant="caption"
              sx={{ color: '#64748b', display: 'block', mt: 0.25 }}
            >
              {headerSubtitle}
            </Typography>
          </Box>
        </Stack>

        <IconButton onClick={onClose} size="small" sx={{ color: '#64748b' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Contenido Principal */}
      <DialogContent sx={{ p: { xs: 2, sm: 3.5 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            border: '1px solid #e2e8f0',
            bgcolor: '#ffffff',
          }}
        >
          {/* Fila de Breadcrumbs y Badges Globales */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              mb: 3,
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar
                variant="rounded"
                sx={{
                  width: 28,
                  height: 28,
                  bgcolor: '#0f172a',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  borderRadius: 1.5,
                }}
              >
                {initials}
              </Avatar>

              <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" sx={{ color: '#94a3b8' }} />}
                sx={{ fontSize: '0.8rem', color: '#64748b' }}
              >
                {type === 'curso' && !selectedModuleId && !selectedResource ? (
                  [
                    <Typography key="my-courses" variant="caption" color="text.secondary">
                      Mis cursos
                    </Typography>,
                    <Typography key="course-name" variant="caption" color="text.secondary">
                      {cursoData.titulo}
                    </Typography>,
                  ]
                ) : (
                  [
                    type === 'curso' ? (
                      <Link
                        key="back-to-course"
                        component="button"
                        variant="caption"
                        underline="hover"
                        color="text.secondary"
                        onClick={() => {
                          setSelectedModuleId(null);
                          setSelectedResource(null);
                        }}
                        sx={{ cursor: 'pointer', fontWeight: 500 }}
                      >
                        {cursoData.titulo}
                      </Link>
                    ) : (
                      <Typography key="course-name" variant="caption" color="text.secondary">
                        {cursoData.titulo}
                      </Typography>
                    ),
                    selectedResource ? (
                      <Link
                        key="back-to-module"
                        component="button"
                        variant="caption"
                        underline="hover"
                        color="text.secondary"
                        onClick={() => setSelectedResource(null)}
                        sx={{ cursor: 'pointer', fontWeight: 500 }}
                      >
                        {activeModule?.titulo || 'Módulo'}
                      </Link>
                    ) : (
                      <Typography key="module-name" variant="caption" color="text.secondary">
                        {activeModule?.titulo || 'Módulo'}
                      </Typography>
                    ),
                    ...(selectedResource
                      ? [
                          <Typography key="resource-name" variant="caption" color="text.secondary">
                            {selectedResource.titulo}
                          </Typography>,
                        ]
                      : []),
                  ]
                )}
              </Breadcrumbs>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={cursoData.estado_curso || 'Publicado'}
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  bgcolor: '#ecfdf5',
                  color: '#15803d',
                  border: '1px solid #bbf7d0',
                }}
              />
              <Chip
                label={cursoData.nombre_modalidad || 'Obligatorio'}
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  bgcolor: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #bfdbfe',
                }}
              />
            </Stack>
          </Box>

          {/* Encabezado y Barra de Progreso */}
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="overline"
              sx={{
                color: '#64748b',
                fontWeight: 700,
                letterSpacing: '0.06em',
                display: 'block',
                lineHeight: 1.2,
              }}
            >
              {kpiLabel}
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, color: '#0f172a', mt: 0.5, mb: 1.5 }}
            >
              {mainTitle}
            </Typography>

            <Stack direction="row" spacing={2} alignItems="center" sx={{ maxWidth: 320 }}>
              <LinearProgress
                variant="determinate"
                value={0}
                sx={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: '#f1f5f9',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    bgcolor: '#2563eb',
                  },
                }}
              />
              <Typography variant="caption" sx={{ color: '#64748b', whiteSpace: 'nowrap' }}>
                0% completado
              </Typography>
            </Stack>
          </Box>

          {/* Lista Contenedora (Módulos o Recursos según el tipo) */}
          <Box
            sx={{
              border: '1px solid #e2e8f0',
              borderRadius: 2.5,
              overflow: 'hidden',
            }}
          >
            {isLoading ? (
              <Box sx={{ p: 4 }}>
                <LinearProgress />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                  Cargando módulos y recursos...
                </Typography>
              </Box>
            ) : isResourceView && selectedResource ? (
              /* VISTA RECURSO INDIVIDUAL */
              (() => {
                const config = getResourceConfig(selectedResource.tipo_recurso_nombre);
                const IconComponent = config.Icon;
                const hasContent = Boolean(
                  selectedResource.instrucciones ||
                  selectedResource.descripcion_html ||
                  selectedResource.url
                );

                return (
                  <Box>
                    <Box
                      sx={{
                        px: 3,
                        py: 2,
                        bgcolor: '#f8fafc',
                        borderBottom: '1px solid #e2e8f0',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            bgcolor: config.bgColor,
                            color: config.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <IconComponent fontSize="small" />
                        </Box>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
                            {config.label}
                          </Typography>
                          {(selectedResource.tipo_material || selectedResource.tipo_examen) && (
                            <Typography variant="caption" sx={{ color: '#64748b' }}>
                              {[selectedResource.tipo_material, selectedResource.tipo_examen]
                                .filter(Boolean)
                                .join(' · ')}
                            </Typography>
                          )}
                        </Box>
                      </Stack>

                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                        {selectedResource.fecha_entrega && (
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <CalendarIcon sx={{ fontSize: 15, color: '#64748b' }} />
                            <Typography variant="caption" sx={{ color: '#64748b' }}>
                              Entrega: {selectedResource.fecha_entrega}
                            </Typography>
                          </Stack>
                        )}
                        {selectedResource.obligatorio === 1 && (
                          <Chip
                            label="Obligatorio"
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              bgcolor: '#eff6ff',
                              color: '#2563eb',
                              border: '1px solid #bfdbfe',
                            }}
                          />
                        )}
                        <StatusBadge activo={selectedResource.activo} />
                      </Stack>
                    </Box>

                    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                      {selectedResource.instrucciones && (
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              color: '#64748b',
                              letterSpacing: '0.05em',
                              display: 'block',
                              mb: 0.75,
                            }}
                          >
                            INSTRUCCIONES
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: '#334155', whiteSpace: 'pre-line', lineHeight: 1.6 }}
                          >
                            {selectedResource.instrucciones}
                          </Typography>
                        </Box>
                      )}

                      {selectedResource.descripcion_html && (
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              color: '#64748b',
                              letterSpacing: '0.05em',
                              display: 'block',
                              mb: 0.75,
                            }}
                          >
                            CONTENIDO
                          </Typography>
                          <Box
                            sx={{
                              color: '#334155',
                              fontSize: '0.875rem',
                              lineHeight: 1.6,
                              '& p': { mt: 0, mb: 1 },
                              '& img': { maxWidth: '100%', borderRadius: 1 },
                            }}
                            dangerouslySetInnerHTML={{ __html: selectedResource.descripcion_html }}
                          />
                        </Box>
                      )}

                      {selectedResource.url && (
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              color: '#64748b',
                              letterSpacing: '0.05em',
                              display: 'block',
                              mb: 0.75,
                            }}
                          >
                            ENLACE DEL RECURSO
                          </Typography>
                          <Button
                            variant="outlined"
                            size="small"
                            component="a"
                            href={selectedResource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                            sx={{
                              textTransform: 'none',
                              borderRadius: 2,
                              borderColor: '#cbd5e1',
                              color: '#0f172a',
                            }}
                          >
                            Abrir recurso
                          </Button>
                        </Box>
                      )}

                      {!hasContent && (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                          Este recurso no tiene contenido o descripción adicional para mostrar en la vista previa.
                        </Typography>
                      )}
                    </Box>
                  </Box>
                );
              })()
            ) : type === 'curso' && !selectedModuleId ? (
              /* VISTA CURSO: LISTA DE MÓDULOS */
              modulosData.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No hay módulos registrados en este curso.
                  </Typography>
                </Box>
              ) : (
                modulosData.map((mod, idx) => (
                  <React.Fragment key={mod.id_modulo}>
                    {idx > 0 && <Divider sx={{ borderColor: '#f1f5f9', mt: 0, mb: 0 }} />}
                    <Box
                      onClick={() => setSelectedModuleId(mod.id_modulo)}
                      sx={{
                        px: 2.5,
                        py: 1.75,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: '#f8fafc' },
                      }}
                    >
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            bgcolor: '#eff6ff',
                            color: '#3b82f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <ContentIcon fontSize="small" />
                        </Box>
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: '#0f172a' }}
                          >
                            {mod.titulo}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748b' }}>
                            Módulo · {mod.total_lecciones} lecciones
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <StatusBadge activo={mod.eliminado === 0 ? 1 : 0} />
                        <UnlockIcon sx={{ fontSize: 18, color: '#64748b' }} />
                      </Stack>
                    </Box>
                  </React.Fragment>
                ))
              )
            ) : (
              /* VISTA MÓDULO O RECURSOS INTERNOS: LISTA DE RECURSOS */
              activeModuleResources.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No hay recursos disponibles en este módulo.
                  </Typography>
                </Box>
              ) : (
                activeModuleResources.map((res: RecursosResponse, idx: number) => {
                  const config = getResourceConfig(res.tipo_recurso_nombre);
                  const IconComponent = config.Icon;
                  const isDraft = res.activo === 0;

                  return (
                    <React.Fragment key={res.id_recurso}>
                      {idx > 0 && <Divider sx={{ borderColor: '#f1f5f9', mt: 0, mb: 0 }} />}
                      <Box
                        onClick={() => setSelectedResource(res)}
                        sx={{
                          px: 2.5,
                          py: 1.75,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 2,
                          cursor: 'pointer',
                          opacity: isDraft ? 0.55 : 1,
                          transition: 'background-color 0.15s ease',
                          '&:hover': { bgcolor: isDraft ? 'transparent' : '#f8fafc' },
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: 2,
                              bgcolor: config.bgColor,
                              color: config.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <IconComponent fontSize="small" />
                          </Box>
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, color: '#0f172a' }}
                            >
                              {res.titulo}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748b' }}>
                              {config.label} {res.tipo_material ? `· ${res.tipo_material}` : ''}
                            </Typography>
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                          {res.obligatorio === 1 && (
                            <Typography
                              variant="caption"
                              sx={{
                                color: '#2563eb',
                                fontWeight: 600,
                                display: { xs: 'none', sm: 'inline' },
                              }}
                            >
                              Obligatorio
                            </Typography>
                          )}
                          <StatusBadge activo={res.activo} />
                          <UnlockIcon sx={{ fontSize: 18, color: '#64748b' }} />
                        </Stack>
                      </Box>
                    </React.Fragment>
                  );
                })
              )
            )}
          </Box>
        </Paper>
      </DialogContent>
    </Dialog>
  );
};
