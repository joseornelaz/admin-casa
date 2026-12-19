import React from "react";
import {
  Autocomplete,
  Box,
  Divider,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useWatch, type Control, type FieldErrors } from "react-hook-form";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import Button from "../../../../atoms/Button/Button";
import type { RegistroVigenciaFormData } from "../types";
import { tipoGrupoOptions } from "../../../../../types/Grupos.interface";

export interface Step1VigenciaProps {
  control: Control<RegistroVigenciaFormData>;
  errors: FieldErrors<RegistroVigenciaFormData>;
  materias: { id_curso: number; titulo: string }[];
  isLoadingMaterias: boolean;
  onNext: () => void;
  onCancel: () => void;
}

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

export const Step1Vigencia: React.FC<Step1VigenciaProps> = ({
  control,
  errors,
  materias,
  isLoadingMaterias,
  onNext,
  onCancel,
}) => {
  const nombreVigencia = useWatch({ control, name: "nombreVigencia" });

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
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
                materias.find((item) => item.id_curso === field.value) || null;

              return (
                <Autocomplete
                  options={materias.filter((m) => m.id_curso !== 0)}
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

        {/* Nombre de la vigencia * */}
        <Box>
          <Typography component="label" htmlFor="nombre-vigencia" sx={labelSx}>
            Nombre de la vigencia *
          </Typography>
          <Controller
            name="nombreVigencia"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                id="nombre-vigencia"
                size="small"
                placeholder="Ej. Vigencia 2026"
                fullWidth
                error={!!errors.nombreVigencia}
                helperText={
                  errors.nombreVigencia?.message ||
                  `Los grupos se nombran con este nombre: «${
                    nombreVigencia?.trim() || "Vigencia"
                  } G1», «G2»...`
                }
                FormHelperTextProps={{
                  sx: {
                    mx: 0,
                    mt: 0.6,
                    fontSize: "0.75rem",
                    color: errors.nombreVigencia ? "#EF4444" : "#6B7280",
                  },
                }}
                sx={inputSx}
              />
            )}
          />
        </Box>

        {/* Tipo de vigencia y Cantidad de grupos * */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <Box>
            <Typography component="label" sx={labelSx}>
              Tipo de vigencia
            </Typography>
            <Controller
              name="tipoVigencia"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small" error={!!errors.tipoVigencia}>
                  <Select
                    {...field}
                    sx={{
                      borderRadius: "10px",
                      fontSize: "0.9rem",
                      backgroundColor: "#FFFFFF",
                    }}
                  >
                    {tipoGrupoOptions.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.tipoVigencia && (
                    <FormHelperText sx={{ mx: 0 }}>
                      {errors.tipoVigencia.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Box>

          <Box>
            <Typography component="label" htmlFor="cantidad-grupos" sx={labelSx}>
              Cantidad de grupos *
            </Typography>
            <Controller
              name="cantidadGrupos"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="cantidad-grupos"
                  type="number"
                  size="small"
                  fullWidth
                  value={field.value ?? 1}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    field.onChange(Number.isNaN(val) ? 1 : Math.max(1, val));
                  }}
                  slotProps={{
                    htmlInput: { min: 1, max: 50 },
                  }}
                  error={!!errors.cantidadGrupos}
                  helperText={errors.cantidadGrupos?.message}
                  sx={inputSx}
                />
              )}
            />
          </Box>
        </Box>

        {/* Fecha de inicio y Fecha de fin */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <Box>
            <Typography component="label" sx={labelSx}>
              Fecha de inicio
            </Typography>
            <Controller
              name="fechaInicio"
              control={control}
              render={({ field: { onChange, value, ...fieldProps } }) => (
                <DatePicker
                  {...fieldProps}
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
                      size: "small",
                      fullWidth: true,
                      error: !!errors.fechaInicio,
                      helperText: errors.fechaInicio?.message,
                      sx: inputSx,
                    },
                  }}
                />
              )}
            />
          </Box>

          <Box>
            <Typography component="label" sx={labelSx}>
              Fecha de fin
            </Typography>
            <Controller
              name="fechaFin"
              control={control}
              render={({ field: { onChange, value, ...fieldProps } }) => (
                <DatePicker
                  {...fieldProps}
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
                      size: "small",
                      fullWidth: true,
                      error: !!errors.fechaFin,
                      helperText: errors.fechaFin?.message,
                      sx: inputSx,
                    },
                  }}
                />
              )}
            />
          </Box>
        </Box>

        {/* Fecha límite de carga * */}
        <Box>
          <Typography component="label" sx={labelSx}>
            Fecha límite de carga *
          </Typography>
          <Controller
            name="fechaLimiteCarga"
            control={control}
            render={({ field: { onChange, value, ...fieldProps } }) => (
              <DatePicker
                {...fieldProps}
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
                    size: "small",
                    fullWidth: true,
                    error: !!errors.fechaLimiteCarga,
                    helperText:
                      errors.fechaLimiteCarga?.message ||
                      "Último día en que el alumno puede cargar la materia. Después de esta fecha ya no podrá cargarla.",
                    FormHelperTextProps: {
                      sx: {
                        mx: 0,
                        mt: 0.6,
                        fontSize: "0.75rem",
                        color: errors.fechaLimiteCarga ? "#EF4444" : "#6B7280",
                      },
                    },
                    sx: inputSx,
                  },
                }}
              />
            )}
          />
        </Box>

        <Divider sx={{ mt: 1, borderColor: "#F3F4F6" }} />

        {/* Botones inferiores */}
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            justifyContent: "flex-end",
            pt: 0.5,
          }}
        >
          <Button
            variant="outlined"
            onClick={onCancel}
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
                backgroundColor: "background.default",
              },
            }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={onNext}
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
            Continuar
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
};
