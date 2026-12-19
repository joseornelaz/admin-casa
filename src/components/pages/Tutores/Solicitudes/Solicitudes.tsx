import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AccountCircleOutlined,
  AttachFile,
  CheckCircleOutline,
  ErrorOutline,
  FolderOutlined,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  GroupsOutlined,
  HelpOutline,
  InboxOutlined,
  Link as LinkIcon,
  Schedule,
  Search,
  Send,
} from '@mui/icons-material';
import { useMainPaddingEffect } from '../../../../context/MainLayoutContext';
import { TutorHeader } from '../components/TutorHeader';

type BandejaFilter = 'por_responder' | 'por_vencer' | 'vencidas' | 'respondidas' | 'todas';
type OrigenFilter = 'perfil' | 'ayuda' | null;
type GrupoFilter = 'IDS C2-A' | 'IDS C2-B' | 'LAE-B' | null;
type UrgencyLevel = 'expired' | 'danger' | 'warning' | 'ok' | 'responded';

interface SolicitudItem {
  id: string;
  studentName: string;
  subject: string;
  message: string;
  course: string;
  group: 'IDS C2-A' | 'IDS C2-B' | 'LAE-B';
  origin: 'perfil' | 'ayuda';
  originLabel: string;
  timeLabel: string;
  receivedAgo: string;
  urgency: UrgencyLevel;
  responded?: boolean;
  responseText?: string;
}

const INITIAL_SOLICITUDES: SolicitudItem[] = [
  {
    id: '1',
    studentName: 'Soto Vargas, Valeria',
    subject: 'El PDF de mi actividad no se sube',
    message: 'Me marca error al subir el archivo de 9 MB. ¿Lo puedo mandar por aquí?',
    course: 'Sistemas Operativos I',
    group: 'LAE-B',
    origin: 'ayuda',
    originLabel: 'Solicitud de ayuda',
    timeLabel: 'Vencida hace 2 h',
    receivedAgo: 'hace 50 h',
    urgency: 'expired',
  },
  {
    id: '2',
    studentName: 'Mendoza Ortiz, Laura',
    subject: 'No entiendo qué piden en la Actividad 4',
    message: 'Hola profesor, ¿podría explicarme qué formato debe llevar el diagrama de flujo de la Actividad 4?',
    course: 'Base de Datos',
    group: 'IDS C2-B',
    origin: 'perfil',
    originLabel: 'Mensaje desde tu perfil',
    timeLabel: 'Quedan 4 h',
    receivedAgo: 'hace 44 h',
    urgency: 'danger',
  },
  {
    id: '3',
    studentName: 'Ramírez Torres, Carlos',
    subject: 'Asesoría antes del examen parcial',
    message: 'Buenas tardes, ¿tendrá algún horario disponible esta semana para resolver dudas del parcial?',
    course: 'Estructura de Datos',
    group: 'IDS C2-A',
    origin: 'perfil',
    originLabel: 'Mensaje desde tu perfil',
    timeLabel: 'Quedan 18 h',
    receivedAgo: 'hace 30 h',
    urgency: 'warning',
  },
  {
    id: '4',
    studentName: 'Navarro Ríos, Diego',
    subject: 'Revisión de mi calificación del Foro 1',
    message: 'Disculpe, subí mi participación en el Foro 1 antes del cierre pero me aparece sin calificación.',
    course: 'Sistemas Operativos I',
    group: 'LAE-B',
    origin: 'ayuda',
    originLabel: 'Solicitud de ayuda',
    timeLabel: 'Quedan 22 h',
    receivedAgo: 'hace 26 h',
    urgency: 'warning',
  },
  {
    id: '5',
    studentName: 'Herrera Díaz, Andrés',
    subject: '¿Puedo entregar la Actividad 5 en equipo?',
    message: 'Hola, somos dos compañeros que queremos trabajar juntos en la Actividad 5, ¿está permitido?',
    course: 'Base de Datos',
    group: 'IDS C2-B',
    origin: 'perfil',
    originLabel: 'Mensaje desde tu perfil',
    timeLabel: 'Quedan 36 h',
    receivedAgo: 'hace 12 h',
    urgency: 'ok',
  },
  {
    id: '6',
    studentName: 'García López, María E.',
    subject: '¿La sesión del jueves se graba?',
    message: 'El jueves tengo cita médica a la hora de la clase, ¿quedará grabada la sesión para verla después?',
    course: 'Estructura de Datos',
    group: 'IDS C2-A',
    origin: 'ayuda',
    originLabel: 'Solicitud de ayuda',
    timeLabel: 'Quedan 45 h',
    receivedAgo: 'hace 3 h',
    urgency: 'ok',
  },
];

const QUICK_REPLIES = [
  {
    label: 'Te comparto la guía',
    text: 'Hola, te comparto la guía paso a paso para resolverlo. Revisa el documento adjunto y me comentas si persiste el problema.',
  },
  {
    label: 'Lo vemos en la sesión',
    text: 'Con gusto lo revisamos en la próxima sesión en vivo para que quede completamente claro.',
  },
  {
    label: 'Ya lo revisé',
    text: 'Ya lo revisé en plataforma y todo se encuentra actualizado. Cualquier otra duda me escribes.',
  },
];

const getUrgencyBadgeStyles = (urgency: UrgencyLevel) => {
  switch (urgency) {
    case 'expired':
    case 'danger':
      return {
        bgcolor: '#fef2f2',
        color: '#dc2626',
      };
    case 'warning':
      return {
        bgcolor: '#fffbeb',
        color: '#d97706',
      };
    case 'ok':
      return {
        bgcolor: '#f0fdf4',
        color: '#16a34a',
      };
    case 'responded':
      return {
        bgcolor: '#eff6ff',
        color: '#2563eb',
      };
  }
};

export const Solicitudes: React.FC = () => {

  const zeroPadding = useMemo(() => ({ p: 0 }), []);
  useMainPaddingEffect(zeroPadding);

  const [solicitudes, setSolicitudes] = useState<SolicitudItem[]>(INITIAL_SOLICITUDES);
  const [selectedId, setSelectedId] = useState<string>('1');
  const [bandeja, setBandeja] = useState<BandejaFilter>('por_responder');
  const [origen, setOrigen] = useState<OrigenFilter>(null);
  const [grupo, setGrupo] = useState<GrupoFilter>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo(() => {
    const active = solicitudes.filter((s) => !s.responded);
    return {
      por_responder: active.length,
      por_vencer: active.filter((s) => s.urgency === 'danger' || s.urgency === 'warning').length,
      vencidas: active.filter((s) => s.urgency === 'expired').length,
      respondidas: solicitudes.filter((s) => s.responded).length,
      todas: solicitudes.length,
      perfil: solicitudes.filter((s) => s.origin === 'perfil').length,
      ayuda: solicitudes.filter((s) => s.origin === 'ayuda').length,
      'IDS C2-A': solicitudes.filter((s) => s.group === 'IDS C2-A').length,
      'IDS C2-B': solicitudes.filter((s) => s.group === 'IDS C2-B').length,
      'LAE-B': solicitudes.filter((s) => s.group === 'LAE-B').length,
    };
  }, [solicitudes]);

  const filteredSolicitudes = useMemo(() => {
    return solicitudes.filter((item) => {
      if (bandeja === 'por_responder' && item.responded) return false;
      if (bandeja === 'por_vencer' && (item.responded || (item.urgency !== 'danger' && item.urgency !== 'warning')))
        return false;
      if (bandeja === 'vencidas' && (item.responded || item.urgency !== 'expired')) return false;
      if (bandeja === 'respondidas' && !item.responded) return false;

      if (origen && item.origin !== origen) return false;
      if (grupo && item.group !== grupo) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.studentName.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [solicitudes, bandeja, origen, grupo, searchQuery]);

  const selectedSolicitud = useMemo(
    () =>
      filteredSolicitudes.find((s) => s.id === selectedId) ||
      filteredSolicitudes[0] ||
      null,
    [filteredSolicitudes, selectedId]
  );

  const handleQuickReply = (text: string) => {
    setReplyText((prev) => (prev ? `${prev}\n${text}` : text));
  };

  const handleSendReply = () => {
    if (!selectedSolicitud || !replyText.trim()) return;
    setSolicitudes((prev) =>
      prev.map((item) =>
        item.id === selectedSolicitud.id
          ? {
              ...item,
              responded: true,
              urgency: 'responded',
              timeLabel: 'Respondida',
              responseText: replyText.trim(),
            }
          : item
      )
    );
    setReplyText('');
    setAttachedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file.name);
    }
  };

  const bandejaTitleMap: Record<BandejaFilter, string> = {
    por_responder: 'Por responder',
    por_vencer: 'Por vencer',
    vencidas: 'Vencidas',
    respondidas: 'Respondidas',
    todas: 'Todas',
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 'calc(100vh - 64px)',
        bgcolor: '#ffffff',
        color: '#111827',
      }}
    >
      {/* Top Header */}
      <TutorHeader sectionTitle="Solicitudes" />

      {/* Main 3-Column Body */}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* Column 1: Left Sidebar Filters */}
        <Box
          sx={{
            width: 220,
            flexShrink: 0,
            borderRight: '1px solid #e5e7eb',
            p: 1.5,
            bgcolor: '#ffffff',
            overflowY: 'auto',
          }}
        >
          {/* Bandeja */}
          <Typography
            variant="caption"
            sx={{ px: 1, color: '#6b7280', fontWeight: 600, display: 'block', mb: 0.5 }}
          >
            Bandeja
          </Typography>
          <List dense disablePadding sx={{ mb: 2 }}>
            {[
              { key: 'por_responder', label: 'Por responder', icon: <InboxOutlined fontSize="small" />, count: counts.por_responder },
              { key: 'por_vencer', label: 'Por vencer', icon: <Schedule fontSize="small" />, count: counts.por_vencer },
              { key: 'vencidas', label: 'Vencidas', icon: <ErrorOutline fontSize="small" />, count: counts.vencidas, countColor: '#dc2626' },
              { key: 'respondidas', label: 'Respondidas', icon: <CheckCircleOutline fontSize="small" />, count: counts.respondidas || undefined },
              { key: 'todas', label: 'Todas', icon: <FolderOutlined fontSize="small" />, count: counts.todas },
            ].map((item) => {
              const active = bandeja === item.key;
              return (
                <ListItemButton
                  key={item.key}
                  selected={active}
                  onClick={() => setBandeja(item.key as BandejaFilter)}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.25,
                    py: 0.6,
                    px: 1,
                    '&.Mui-selected': {
                      bgcolor: '#eff6ff',
                      color: '#2563eb',
                      '&:hover': { bgcolor: '#dbeafe' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28, color: active ? '#2563eb' : '#6b7280' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: 13,
                      fontWeight: active ? 600 : 400,
                    }}
                  />
                  {item.count !== undefined && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: item.countColor || (active ? '#2563eb' : '#6b7280'),
                      }}
                    >
                      {item.count}
                    </Typography>
                  )}
                </ListItemButton>
              );
            })}
          </List>

          {/* Origen */}
          <Typography
            variant="caption"
            sx={{ px: 1, color: '#6b7280', fontWeight: 600, display: 'block', mb: 0.5 }}
          >
            Origen
          </Typography>
          <List dense disablePadding sx={{ mb: 2 }}>
            {[
              { key: 'perfil', label: 'Desde tu perfil', icon: <AccountCircleOutlined fontSize="small" />, count: counts.perfil },
              { key: 'ayuda', label: 'Solicitud de ayuda', icon: <HelpOutline fontSize="small" />, count: counts.ayuda },
            ].map((item) => {
              const active = origen === item.key;
              return (
                <ListItemButton
                  key={item.key}
                  selected={active}
                  onClick={() => setOrigen(active ? null : (item.key as OrigenFilter))}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.25,
                    py: 0.6,
                    px: 1,
                    '&.Mui-selected': {
                      bgcolor: '#eff6ff',
                      color: '#2563eb',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28, color: active ? '#2563eb' : '#6b7280' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: 13, fontWeight: active ? 600 : 400 }}
                  />
                  <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 600 }}>
                    {item.count}
                  </Typography>
                </ListItemButton>
              );
            })}
          </List>

          {/* Grupo */}
          <Typography
            variant="caption"
            sx={{ px: 1, color: '#6b7280', fontWeight: 600, display: 'block', mb: 0.5 }}
          >
            Grupo
          </Typography>
          <List dense disablePadding>
            {(['IDS C2-A', 'IDS C2-B', 'LAE-B'] as const).map((grp) => {
              const active = grupo === grp;
              return (
                <ListItemButton
                  key={grp}
                  selected={active}
                  onClick={() => setGrupo(active ? null : grp)}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.25,
                    py: 0.6,
                    px: 1,
                    '&.Mui-selected': {
                      bgcolor: '#eff6ff',
                      color: '#2563eb',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28, color: active ? '#2563eb' : '#6b7280' }}>
                    <GroupsOutlined fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={grp}
                    primaryTypographyProps={{ fontSize: 13, fontWeight: active ? 600 : 400 }}
                  />
                  <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 600 }}>
                    {counts[grp]}
                  </Typography>
                </ListItemButton>
              );
            })}
          </List>
        </Box>

        {/* Column 2: Request List */}
        <Box
          sx={{
            width: 340,
            flexShrink: 0,
            borderRight: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: '#ffffff',
          }}
        >
          <Box sx={{ p: 2, borderBottom: '1px solid #f3f4f6' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#111827' }}>
              {bandejaTitleMap[bandeja]}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6b7280', display: 'block', mt: 0.5, lineHeight: 1.4 }}>
              Solo las que te llegan a ti. Respondes en 48 h; se marca en ámbar después de 24 h y en rojo después de 40 h.
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por alumno o asunto"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                mt: 1.5,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  fontSize: 13,
                  bgcolor: '#ffffff',
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: 18, color: '#9ca3af' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Box sx={{ flex: 1, overflowY: 'auto' }}>
            {filteredSolicitudes.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No hay solicitudes que coincidan con los filtros.
                </Typography>
              </Box>
            ) : (
              filteredSolicitudes.map((item) => {
                const isSelected = selectedSolicitud?.id === item.id;
                const badgeStyle = getUrgencyBadgeStyles(item.urgency);
                return (
                  <Box
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      borderBottom: '1px solid #f3f4f6',
                      borderLeft: isSelected ? '3px solid #2563eb' : '3px solid transparent',
                      bgcolor: isSelected ? '#eff6ff' : '#ffffff',
                      '&:hover': {
                        bgcolor: isSelected ? '#eff6ff' : '#f9fafb',
                      },
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                      <Typography variant="caption" sx={{ color: '#6b7280', fontWeight: 500 }}>
                        {item.studentName}
                      </Typography>
                      <Box
                        sx={{
                          px: 1,
                          py: 0.25,
                          borderRadius: 1,
                          fontSize: 11,
                          fontWeight: 600,
                          ...badgeStyle,
                        }}
                      >
                        {item.timeLabel}
                      </Box>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: '#111827',
                        mb: 0.5,
                        lineHeight: 1.3,
                      }}
                    >
                      {item.subject}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6b7280' }}>
                      {item.group} · {item.originLabel}
                    </Typography>
                  </Box>
                );
              })
            )}
          </Box>
        </Box>

        {/* Column 3: Detail & Reply Panel */}
        <Box sx={{ flex: 1, p: 3, overflowY: 'auto', bgcolor: '#ffffff' }}>
          {selectedSolicitud ? (
            <Box sx={{ maxWidth: 760 }}>
              {/* Top Meta */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Chip
                    label={selectedSolicitud.originLabel}
                    size="small"
                    sx={{
                      bgcolor: '#f3f4f6',
                      color: '#374151',
                      fontWeight: 500,
                      fontSize: 12,
                      borderRadius: 1.5,
                    }}
                  />
                  <Typography variant="caption" sx={{ color: '#6b7280' }}>
                    {selectedSolicitud.course} · {selectedSolicitud.group}
                  </Typography>
                </Stack>

                <Box
                  sx={{
                    px: 1.25,
                    py: 0.4,
                    borderRadius: 1,
                    fontSize: 12,
                    fontWeight: 600,
                    ...getUrgencyBadgeStyles(selectedSolicitud.urgency),
                  }}
                >
                  {selectedSolicitud.timeLabel}
                </Box>
              </Stack>

              {/* Subject Title */}
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', mb: 2 }}>
                {selectedSolicitud.subject}
              </Typography>

              {/* Student Message Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  mb: 3,
                  borderRadius: 2,
                  border: '1px solid #e5e7eb',
                  borderLeft: '3px solid #d1d5db',
                  bgcolor: '#ffffff',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#111827' }}>
                    {selectedSolicitud.studentName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6b7280' }}>
                    {selectedSolicitud.receivedAgo}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: '#374151', lineHeight: 1.5 }}>
                  {selectedSolicitud.message}
                </Typography>
              </Paper>

              {selectedSolicitud.responded && selectedSolicitud.responseText && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: 2,
                    border: '1px solid #dbeafe',
                    bgcolor: '#eff6ff',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#2563eb', display: 'block', mb: 0.5 }}>
                    Tu respuesta enviada
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#1e3a8a' }}>
                    {selectedSolicitud.responseText}
                  </Typography>
                </Paper>
              )}

              {/* Reply Section */}
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#111827', mb: 1.25 }}>
                Tu respuesta
              </Typography>

              {/* Quick Reply Chips */}
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={1.5}>
                {QUICK_REPLIES.map((qr) => (
                  <Chip
                    key={qr.label}
                    label={qr.label}
                    size="small"
                    onClick={() => handleQuickReply(qr.text)}
                    sx={{
                      bgcolor: '#eff6ff',
                      color: '#2563eb',
                      fontWeight: 600,
                      fontSize: 12,
                      borderRadius: 1.5,
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: '#dbeafe',
                      },
                    }}
                  />
                ))}
              </Stack>

              {/* Rich Text Editor Box */}
              <Paper
                elevation={0}
                sx={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 2,
                  overflow: 'hidden',
                  mb: 1.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={0.5}
                  alignItems="center"
                  sx={{
                    px: 1.5,
                    py: 0.75,
                    borderBottom: '1px solid #e5e7eb',
                    bgcolor: '#ffffff',
                  }}
                >
                  <Tooltip title="Negrita">
                    <IconButton size="small" onClick={() => setReplyText((p) => `${p}**texto**`)}>
                      <FormatBold sx={{ fontSize: 18, color: '#4b5563' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Cursiva">
                    <IconButton size="small" onClick={() => setReplyText((p) => `${p}*texto*`)}>
                      <FormatItalic sx={{ fontSize: 18, color: '#4b5563' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Lista">
                    <IconButton size="small" onClick={() => setReplyText((p) => `${p}\n- `)}>
                      <FormatListBulleted sx={{ fontSize: 18, color: '#4b5563' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Enlace">
                    <IconButton size="small" onClick={() => setReplyText((p) => `${p} https://`)}>
                      <LinkIcon sx={{ fontSize: 18, color: '#4b5563' }} />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <TextField
                  multiline
                  minRows={5}
                  fullWidth
                  placeholder="Escribe tu respuesta..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  variant="standard"
                  InputProps={{
                    disableUnderline: true,
                    sx: {
                      p: 1.5,
                      fontSize: 14,
                      color: '#111827',
                    },
                  }}
                />
              </Paper>

              {attachedFile && (
                <Typography variant="caption" sx={{ color: '#2563eb', display: 'block', mb: 1 }}>
                  Archivo adjunto: {attachedFile}
                </Typography>
              )}

              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={handleFileChange}
              />

              <Stack spacing={1.25} alignItems="flex-start">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AttachFile sx={{ fontSize: 16 }} />}
                  onClick={() => fileInputRef.current?.click()}
                  sx={{
                    textTransform: 'none',
                    color: '#374151',
                    borderColor: '#d1d5db',
                    borderRadius: 1.5,
                    fontWeight: 500,
                    px: 1.5,
                    '&:hover': {
                      borderColor: '#9ca3af',
                      bgcolor: '#f9fafb',
                    },
                  }}
                >
                  Adjuntar
                </Button>

                <Button
                  variant="contained"
                  startIcon={<Send sx={{ fontSize: 16 }} />}
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  sx={{
                    textTransform: 'none',
                    bgcolor: '#111827',
                    color: '#ffffff',
                    borderRadius: 1.5,
                    fontWeight: 600,
                    px: 2,
                    py: 0.85,
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: '#1f2937',
                      boxShadow: 'none',
                    },
                  }}
                >
                  Enviar respuesta
                </Button>
              </Stack>
            </Box>
          ) : (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Selecciona una solicitud para ver su detalle.
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Solicitudes;
