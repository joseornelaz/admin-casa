import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  DialogContent,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { useMutation } from "@tanstack/react-query";

import Button from "../../../atoms/Button/Button";
import { Dialog } from "../../../atoms/Dialog/Dialog";
import { useNotification } from "../../../../providers/NotificationProvider";
import { GetMaterias } from "../../../../services/MateriasService";
import {
  GetVigenciaById,
  PutActualizarVigencia,
} from "../../../../services/VigenciasService";
import {
  VigenciaFormSchema,
  type VigenciaFormData,
} from "../../../../schemas/vigenciaSchema";
import type { VigenciaPayload } from "../../../../types/Vigencias.interface";
import type { Curso } from "../../../../types/Cursos.interface";

export type EditarVigenciasDialogProps = {
  isOpen?: boolean;
  close: (isSaved: boolean) => void;
  idVigencia?: number;
  materias?: { id_curso: number; titulo: string }[];
};

type MateriaOption = {
  id: number;
  nombre: string;
};

const labelSx = {
  fontSize: "0.84rem",
  fontWeight: 500,
  color: "#4B5563",
  mb: 0.75,
  display: "block",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#FFFFFF",
    fontSize: "0.9rem",
  },
};

const tipoVigenciaOptions = [
  { id: "Normal", label: "Normal" },
  { id: "Prueba", label: "Prueba" },
  { id: "Especial", label: "Especial" },
  { id: "Recursamiento", label: "Recursamiento" },
];

const defaultValues: VigenciaFormData = {
  idMateria: 0,
  nombre: "Vigencia SOI 2025",
  tipoVigencia: "Normal",
  fechaInicio: "",
  fechaFin: "",
  fechaProrroga: "",
  fechaLimiteCarga: "",
};

export const EditarVigenciasDialog: React.FC<EditarVigenciasDialogProps> = ({
  isOpen,
  close,
  idVigencia,
  materias,
}) => {
  const { showNotification } = useNotification();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Carga de materias (GetMaterias devuelve cursos)
  const { data: materiasData, isLoading: isLoadingMaterias } = GetMaterias({
    enabled: true,
  });
  
  const materiasOptions = useMemo<MateriaOption[]>(() => {
    const materias = (materiasData as Curso[] | undefined) ?? [];
    const mapped = materias.map((curso) => ({
      id: curso.id_curso,
      nombre: curso.titulo,
    }));
    return [{ id: 0, nombre: "Seleccionar" }, ...mapped];
  }, [materiasData]);

  const materiaIds = useMemo(
    () => materiasOptions.map((m) => m.id).filter((id) => id !== 0),
    [materiasOptions]
  );

  // Formulario con validación Zod
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VigenciaFormData>({
    resolver: zodResolver(VigenciaFormSchema(materiaIds)),
    defaultValues,
    mode: "onTouched",
  });

  // Control de apertura
  useEffect(() => {
    setOpen(isOpen ?? false);
  }, [isOpen]);

  // Obtención de datos actuales de la vigencia si se provee id
  const { data: vigenciaData, isSuccess } = GetVigenciaById(idVigencia ?? 0, {
    enabled: !!idVigencia,
  });

  useEffect(() => {
    if (open && isSuccess && vigenciaData) {
      reset({
        idMateria: vigenciaData.idMateria ?? 0,
        nombre: vigenciaData.nombre ?? "",
        tipoVigencia: vigenciaData.tipoVigencia ?? "Normal",
        fechaInicio: vigenciaData.fechaInicio ?? "",
        fechaFin: vigenciaData.fechaFin ?? "",
        fechaProrroga: vigenciaData.fechaProrroga ?? "",
        fechaLimiteCarga: "",
      });
    }
  }, [vigenciaData, isSuccess, reset, open]);

  // Cierre
  const handleClose = () => {
    reset(defaultValues);
    setOpen(false);
    close(false);
  };

  // Mutación para actualizar
  const updateMutation = useMutation({
    mutationFn: PutActualizarVigencia,
    onSuccess: () => {
      showNotification("Vigencia actualizada correctamente", "success");
      setLoading(false);
      setOpen(false);
      close(true);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showNotification(
        err?.response?.data?.message ?? "Ocurrió un error inesperado al actualizar la vigencia",
        "error"
      );
      setLoading(false);
    },
  });

  const onSubmit = async (data: VigenciaFormData) => {
    setLoading(true);
    const payload: Partial<VigenciaPayload> = {
      idMateria: data.idMateria,
      nombre: data.nombre,
      tipoVigencia: data.tipoVigencia,
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      fechaProrroga: data.fechaProrroga ?? "",
    };

    updateMutation.mutate({
      id: idVigencia ?? 0,
      payload,
    });
  };

  return (
    <Dialog
      isOpen={open}
      onClose={handleClose}
      sxProps={{
        margin: "12px",
        width: "520px",
        maxWidth: "95vw",
        borderRadius: "20px",
        backgroundColor: "#FFFFFF",
      }}
    >
      <DialogContent
        sx={{
          backgroundColor: "#FFFFFF",
          padding: { xs: "20px", sm: "28px" },
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          {/* Header con icono azul y título */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              mb: 3,
            }}
          >
            <CalendarTodayOutlinedIcon
              sx={{
                fontSize: 22,
                color: "#2563EB",
              }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "#111827",
                fontSize: "1.2rem",
                letterSpacing: "-0.2px",
              }}
            >
              Editar Vigencia
            </Typography>
          </Box>

          {/* Formulario */}
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}
          >
            {/* Materia */}
            <Box>
                      <Typography component="label" sx={labelSx}>
                        Materia
                      </Typography>
                      <Controller
                        name="idMateria"
                        control={control}
                        render={({ field }) => {
                          const selectedOption =
                            (materias ?? []).find((item) => item.id_curso === field.value) || null;
            
                          return (
                            <Autocomplete
                              options={(materias ?? []).filter((m) => m.id_curso !== 0)}
                              loading={isLoadingMaterias}
                              getOptionLabel={(option) => option.titulo}
                              isOptionEqualToValue={(option, value) =>
                                option.id_curso === value.id_curso
                              }
                              value={selectedOption && selectedOption.id_curso !== 0 ? selectedOption : null}
                              onChange={(_, newValue) => {
                                field.onChange(newValue ? newValue.id_curso : 0);
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  placeholder="Seleccionar materia..."
                                  error={!!errors.idMateria}
                                  helperText={errors.idMateria?.message}
                                  sx={inputSx}
                                />
                              )}
                            />
                          );
                        }}
                      />
                    </Box>

            {/* Nombre de la Vigencia */}
            <Controller
              name="nombre"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="nombre-vigencia"
                  label="Nombre de la Vigencia"
                  placeholder="Ej. Vigencia SOI 2025"
                  fullWidth
                  error={!!errors.nombre}
                  helperText={errors.nombre?.message}
                  slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                      sx: { borderRadius: "10px" },
                    },
                  }}
                />
              )}
            />

            {/* Tipo de Vigencia */}
            <Controller
              name="tipoVigencia"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.tipoVigencia}>
                  <InputLabel id="tipo-vigencia-select-label" shrink>
                    Tipo de vigencia
                  </InputLabel>
                  <Select
                    {...field}
                    labelId="tipo-vigencia-select-label"
                    label="Tipo de vigencia"
                    notched
                    sx={{ borderRadius: "10px" }}
                  >
                    {tipoVigenciaOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.tipoVigencia && (
                    <FormHelperText>
                      {errors.tipoVigencia.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />

            {/* Fila: Fecha de inicio y Fecha de fin */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              {/* Fecha de inicio */}
              <Controller
                name="fechaInicio"
                control={control}
                render={({ field: { onChange, value, ...fieldProps } }) => (
                  <DatePicker
                    {...fieldProps}
                    label="Fecha de inicio"
                    format="DD/MM/YYYY"
                    value={value ? dayjs(value) : null}
                    onChange={(date) => {
                      const dayjsDate = date as dayjs.Dayjs | null;
                      onChange(
                        dayjsDate && dayjsDate.isValid()
                          ? dayjsDate.format("YYYY-MM-DD")
                          : ""
                      );
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.fechaInicio,
                        helperText: errors.fechaInicio?.message,
                        InputLabelProps: { shrink: true },
                      },
                    }}
                  />
                )}
              />

              {/* Fecha de fin */}
              <Controller
                name="fechaFin"
                control={control}
                render={({ field: { onChange, value, ...fieldProps } }) => (
                  <DatePicker
                    {...fieldProps}
                    label="Fecha de fin"
                    format="DD/MM/YYYY"
                    value={value ? dayjs(value) : null}
                    onChange={(date) => {
                      const dayjsDate = date as dayjs.Dayjs | null;
                      onChange(
                        dayjsDate && dayjsDate.isValid()
                          ? dayjsDate.format("YYYY-MM-DD")
                          : ""
                      );
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.fechaFin,
                        helperText: errors.fechaFin?.message,
                        InputLabelProps: { shrink: true },
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Fecha de prórroga */}
            <Controller
              name="fechaProrroga"
              control={control}
              render={({ field: { onChange, value, ...fieldProps } }) => (
                <DatePicker
                  {...fieldProps}
                  label="Fecha de prórroga"
                  format="DD/MM/YYYY"
                  value={value ? dayjs(value) : null}
                  onChange={(date) => {
                    const dayjsDate = date as dayjs.Dayjs | null;
                    onChange(
                      dayjsDate && dayjsDate.isValid()
                        ? dayjsDate.format("YYYY-MM-DD")
                        : ""
                    );
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.fechaProrroga,
                      helperText: errors.fechaProrroga?.message,
                      InputLabelProps: { shrink: true },
                    },
                  }}
                />
              )}
            />

            {/* Fecha límite de carga */}
            <Controller
              name="fechaLimiteCarga"
              control={control}
              render={({ field: { onChange, value, ...fieldProps } }) => (
                <DatePicker
                  {...fieldProps}
                  label="Fecha límite de carga"
                  format="DD/MM/YYYY"
                  value={value ? dayjs(value) : null}
                  onChange={(date) => {
                    const dayjsDate = date as dayjs.Dayjs | null;
                    onChange(
                      dayjsDate && dayjsDate.isValid()
                        ? dayjsDate.format("YYYY-MM-DD")
                        : ""
                    );
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.fechaLimiteCarga,
                      helperText:
                        errors.fechaLimiteCarga?.message ||
                        "Después de la fecha límite el alumno ya no puede cargar la materia.",
                      InputLabelProps: { shrink: true },
                      FormHelperTextProps: {
                        sx: {
                          mx: 0,
                          mt: 0.6,
                          fontSize: "0.75rem",
                          color: errors.fechaLimiteCarga ? "#EF4444" : "#6B7280",
                        },
                      },
                    },
                  }}
                />
              )}
            />

            <Divider sx={{ borderColor: "#F3F4F6", my: 0.5 }} />

            {/* Botones de acción inferiores */}
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                justifyContent: "flex-end",
              }}
            >
              <Button
                variant="outlined"
                onClick={handleClose}
                disabled={loading}
                icon={<CloseIcon sx={{ fontSize: 16, color: "#4B5563" }} />}
                iconPosition="start"
                sxProps={{
                  borderRadius: "10px",
                  borderColor: "#E5E7EB",
                  color: "#4B5563",
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "0.88rem",
                  px: 2.5,
                  "&:hover": {
                    borderColor: "#D1D5DB",
                    backgroundColor: "#F9FAFB",
                  },
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit(onSubmit)}
                disabled={loading}
                isLoading={loading}
                sxProps={{
                  borderRadius: "10px",
                  backgroundColor: "#111827",
                  color: "#FFFFFF",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.88rem",
                  px: 3,
                  "&:hover": {
                    backgroundColor: "#1F2937",
                  },
                }}
              >
                Guardar vigencia
              </Button>
            </Box>
          </Box>
        </LocalizationProvider>
      </DialogContent>
    </Dialog>
  );
};

export default EditarVigenciasDialog;
