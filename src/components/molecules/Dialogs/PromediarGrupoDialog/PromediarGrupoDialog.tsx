import React, { useCallback, useState } from 'react';
import {
  Box,
  Checkbox,
  DialogActions,
  DialogContent,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import Button from '../../../atoms/Button/Button';
import { Dialog } from '../../../atoms/Dialog/Dialog';

export type AlumnoPromedio = {
  id: number;
  nombre: string;
  calificacion: number;
};

type PromediarGrupoDialogProps = {
  isOpen: boolean;
  alumnos: AlumnoPromedio[];
  onClose: () => void;
  onPromediar: (idsSeleccionados: number[]) => void;
};

type Step = 'seleccion' | 'confirmar' | 'exito';

export const PromediarGrupoDialog: React.FC<PromediarGrupoDialogProps> = ({
  isOpen,
  alumnos,
  onClose,
  onPromediar,
}) => {
  const [step, setStep] = useState<Step>('seleccion');
  const [selectedIds, setSelectedIds] = useState<number[]>(alumnos.map((a) => a.id));
  const [promediando, setPromediando] = useState(false);
  const [cuadroPromediado, setCuadroPromediado] = useState<number>(0);

  const total = alumnos.length;
  const seleccionados = selectedIds.length;
  const todosSeleccionados = seleccionados > 0 && seleccionados === total;

  // Reiniciar selección cada vez que se abre el diálogo
  React.useEffect(() => {
    if (isOpen) {
      setStep('seleccion');
      setSelectedIds(alumnos.map((a) => a.id));
      setCuadroPromediado(0);
      setPromediando(false);
    }
  }, [isOpen, alumnos]);

  const handleToggleAll = (checked: boolean) => {
    setSelectedIds(checked ? alumnos.map((a) => a.id) : []);
  };

  const handleToggleAlumno = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePromediar = () => {
    if (selectedIds.length === 0) return;
    setStep('confirmar');
  };

  const handleConfirmar = async () => {
    setPromediando(true);
    try {
      await onPromediar(selectedIds);
      setCuadroPromediado(selectedIds.length);
      setStep('exito');
    } finally {
      setPromediando(false);
    }
  };

  const handleReset = useCallback(() => {
    setStep('seleccion');
    setSelectedIds(alumnos.map((a) => a.id));
  }, [alumnos]);

  if (!isOpen) return null;

  // ============================================================
  // PASO 1: SELECCIÓN DE ALUMNOS (Imagen 1)
  // ============================================================
  if (step === 'seleccion') {
    return (
      <Dialog
        isOpen={isOpen}
        onClose={onClose}
        sxProps={{ margin: '5px', width: '520px', maxWidth: '95vw' }}
      >
        <Box
          sx={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            minWidth: 320,
            overflow: 'hidden',
          }}
        >
          {/* Cabecera */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              px: 3,
              pt: 2.5,
              pb: 2,
              borderBottom: '1px solid #E5E7EB',
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', fontSize: '1.125rem', lineHeight: 1.3 }}>
                Promediar grupo
              </Typography>
              <Typography variant="body2" sx={{ color: '#6B7280', fontSize: '0.875rem', mt: 0.5 }}>
                Selecciona los alumnos a incluir en el cálculo
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={onClose}
              aria-label="Cerrar"
              sx={{ color: '#6B7280', p: 0.5, mt: -0.5, mr: -0.5, '&:hover': { color: '#111827', backgroundColor: '#F3F4F6' } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Seleccionar todos */}
          <Box
            onClick={() => handleToggleAll(!todosSeleccionados)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 3,
              py: 1.25,
              borderBottom: '1px solid #E5E7EB',
              cursor: 'pointer',
              '&:hover': { backgroundColor: 'background.default' },
            }}
          >
            <Checkbox
              size="small"
              checked={todosSeleccionados}
              indeterminate={seleccionados > 0 && seleccionados < total}
              onChange={(e) => {
                e.stopPropagation();
                handleToggleAll(e.target.checked);
              }}
              sx={{
                p: 0.25,
                color: '#D1D5DB',
                '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: '#2563EB' },
              }}
            />
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#111827', fontSize: '0.9rem' }}>
              Seleccionar todos
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: '#6B7280',
                ml: 'auto',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                fontSize: '0.8125rem',
              }}
            >
              {seleccionados} / {total} seleccionados
            </Typography>
          </Box>

          {/* Lista de alumnos */}
          <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
            {alumnos.map((alumno) => {
              const isSelected = selectedIds.includes(alumno.id);
              return (
                <Box
                  key={alumno.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 3,
                    py: 1.25,
                    borderBottom: '1px solid #F3F4F6',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                    '&:hover': { backgroundColor: 'background.default' },
                    '&:last-of-type': { borderBottom: 'none' },
                  }}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('input[type="checkbox"]')) return;
                    handleToggleAlumno(alumno.id);
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleToggleAlumno(alumno.id);
                    }}
                    sx={{
                      p: 0.25,
                      color: '#D1D5DB',
                      '&.Mui-checked': { color: '#2563EB' },
                    }}
                  />
                  <Typography variant="body2" sx={{ color: '#111827', fontSize: '0.9rem', fontWeight: 500, flex: 1 }}>
                    {alumno.nombre}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#4B5563',
                      fontSize: '0.8125rem',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Cal. {alumno.calificacion.toFixed(1)}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          {/* Acciones */}
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              display: 'flex',
              gap: 1.5,
              borderTop: '1px solid #E5E7EB',
            }}
          >
            <Button
              variant="outlined"
              size="medium"
              onClick={onClose}
              disabled={promediando}
              sxProps={{
                flex: 1,
                height: '42px',
                borderRadius: '10px',
                borderColor: '#E5E7EB',
                color: '#374151',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                '&:hover': { borderColor: '#D1D5DB', backgroundColor: 'background.default' },
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              size="medium"
              onClick={handlePromediar}
              disabled={promediando || seleccionados === 0}
              sxProps={{
                flex: 1.8,
                height: '42px',
                borderRadius: '10px',
                backgroundColor: '#111827',
                color: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                '&:hover': { backgroundColor: '#1F2937' },
                '&:disabled': { backgroundColor: '#9CA3AF', color: '#FFFFFF' },
              }}
            >
              Promediar ahora
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    );
  }

  // ============================================================
  // PASO 2: CONFIRMACIÓN (Imagen 2)
  // ============================================================
  if (step === 'confirmar') {
    return (
      <Dialog
        isOpen={isOpen}
        onClose={() => setStep('seleccion')}
        sxProps={{ width: '420px', maxWidth: '90vw' }}
      >
        <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 280 }}>
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ lineHeight: '24px', fontSize: '0.95rem', color: '#111827', fontWeight: 500 }}
          >
            ¿Estás seguro de promediar el grupo? Esta acción calculará el promedio de los alumnos
            seleccionados.
          </Typography>
          <DialogActions sx={{ p: 0, display: 'flex', justifyContent: 'flex-end', gap: 1.5, pt: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setStep('seleccion')}
              disabled={promediando}
              sxProps={{
                borderRadius: '12px',
                borderColor: '#ccc',
                color: '#666',
                textTransform: 'none',
                fontWeight: 600,
                px: 2.5,
                '&:hover': { borderColor: '#999' },
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleConfirmar}
              disabled={promediando}
              sxProps={{
                borderRadius: '12px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                '&:hover': { backgroundColor: '#1D4ED8' },
                '&:disabled': { backgroundColor: '#9CA3AF' },
              }}
            >
              Aceptar
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
    );
  }

  // ============================================================
  // PASO 3: ÉXITO (Imagen 3)
  // ============================================================
  if (step === 'exito') {
    return (
      <Dialog
        isOpen={isOpen}
        onClose={onClose}
        sxProps={{ width: '420px', maxWidth: '90vw' }}
      >
        <DialogContent
          sx={{
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            textAlign: 'center',
            minWidth: 280,
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircleOutlineIcon sx={{ color: '#16A34A', fontSize: 32 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', fontSize: '1.2rem' }}>
            Grupo promediado con éxito
          </Typography>
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ lineHeight: '1.6', fontSize: '0.9rem', color: '#6B7280' }}
          >
            Se calculó el promedio para {cuadroPromediado} alumno(s) seleccionado(s) del grupo. Los
            resultados ya están disponibles en el reporte del grupo.
          </Typography>
          <Box sx={{ mt: 1 }}>
            <Button
              variant="contained"
              size="small"
              onClick={handleReset}
              disabled={promediando}
              sxProps={{
                borderRadius: '8px',
                backgroundColor: '#111827',
                color: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                '&:hover': { backgroundColor: '#1F2937' },
              }}
            >
              Cerrar
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return null;
};
