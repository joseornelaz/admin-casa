import React, { useEffect, useRef } from "react";
import {
  Box,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import Button from "../../../../atoms/Button/Button";
import type { RegistroVigenciaFormData } from "../types";

export interface Step4ClasesProps {
  control: Control<RegistroVigenciaFormData>;
  setValue: UseFormSetValue<RegistroVigenciaFormData>;
  loading: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  onBack: () => void;
}

const labelSx = {
  fontSize: "0.82rem",
  fontWeight: 500,
  color: "#4B5563",
  mb: 0.75,
  display: "block",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#FFFFFF",
    fontSize: "0.88rem",
  },
};

export const Step4Clases: React.FC<Step4ClasesProps> = ({
  control,
  setValue,
  loading,
  onSubmit,
  onCancel,
  onBack,
}) => {
  const modoClases = useWatch({ control, name: "modoClases" });
  const grupos = useWatch({ control, name: "grupos" }) || [];
  const fechaInicio = useWatch({ control, name: "fechaInicio" });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "clases",
  });

  const claseRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shouldScrollToNewRef = useRef(false);

  useEffect(() => {
    if (shouldScrollToNewRef.current && fields.length > 0) {
      shouldScrollToNewRef.current = false;
      const lastCard = claseRefs.current[fields.length - 1];
      lastCard?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [fields.length]);

  const handleAddClase = () => {
    shouldScrollToNewRef.current = true;
    append({
      nombre: "",
      enlaceTutoria: "",
      fecha: fechaInicio || dayjs().format("YYYY-MM-DD"),
      hora: "18:00",
      descripcion: "",
      grupos: grupos.map((g) => g.nombre),
    });
  };

  const handleGenerateLink = (index: number) => {
    const slug = Math.random().toString(36).substring(2, 8);
    setValue(`clases.${index}.enlaceTutoria`, `https://meet.jit.si/casa-clase-${slug}`);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        {/* Selector: Después vs Crear clases ahora */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <Box
            onClick={() => setValue("modoClases", "despues")}
            sx={{
              p: 1.75,
              borderRadius: "12px",
              border:
                modoClases === "despues"
                  ? "1.5px solid #111827"
                  : "1px solid #E5E7EB",
              backgroundColor: "#FFFFFF",
              cursor: "pointer",
              transition: "all 0.15s ease",
              "&:hover": {
                borderColor: modoClases === "despues" ? "#111827" : "#D1D5DB",
              },
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "#111827" }}>
              Después
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#6B7280", mt: 0.25 }}>
              Crea los grupos y agrega clases más tarde
            </Typography>
          </Box>

          <Box
            onClick={() => setValue("modoClases", "ahora")}
            sx={{
              p: 1.75,
              borderRadius: "12px",
              border:
                modoClases === "ahora"
                  ? "1.5px solid #111827"
                  : "1px solid #E5E7EB",
              backgroundColor: "#FFFFFF",
              cursor: "pointer",
              transition: "all 0.15s ease",
              "&:hover": {
                borderColor: modoClases === "ahora" ? "#111827" : "#D1D5DB",
              },
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "#111827" }}>
              Crear clases ahora
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#6B7280", mt: 0.25 }}>
              Se asignan por grupo
            </Typography>
          </Box>
        </Box>

        {/* Formulario de clases cuando modoClases === "ahora" */}
        {modoClases === "ahora" && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {fields.map((fieldItem, index) => (
              <Box
                key={fieldItem.id}
                ref={(el: HTMLDivElement | null) => {
                  claseRefs.current[index] = el;
                }}
                sx={{
                  border: "1px solid #E5E7EB",
                  borderRadius: "12px",
                  p: 2.25,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  backgroundColor: "#FFFFFF",
                  scrollMarginTop: "12px",
                }}
              >
                {/* Título de la tarjeta de clase */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    sx={{ fontWeight: 700, fontSize: "0.92rem", color: "#111827" }}
                  >
                    Clase {index + 1}
                  </Typography>
                  {fields.length > 1 && (
                    <IconButton
                      size="small"
                      onClick={() => remove(index)}
                      aria-label={`Eliminar clase ${index + 1}`}
                      sx={{ color: "#9CA3AF", "&:hover": { color: "#EF4444" } }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>

                {/* Nombre de la clase * */}
                <Box>
                  <Typography component="label" sx={labelSx}>
                    Nombre de la clase *
                  </Typography>
                  <Controller
                    name={`clases.${index}.nombre`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        fullWidth
                        placeholder="Ej. Sesión 1 · Fundamentos"
                        sx={inputSx}
                      />
                    )}
                  />
                </Box>

                {/* Enlace de tutoría + Generar link */}
                <Box>
                  <Typography component="label" sx={labelSx}>
                    Enlace de tutoría
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Controller
                      name={`clases.${index}.enlaceTutoria`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          fullWidth
                          placeholder="Pega el link o genera uno nuevo"
                          sx={inputSx}
                        />
                      )}
                    />
                    <Button
                      variant="outlined"
                      onClick={() => handleGenerateLink(index)}
                      icon={<LinkOutlinedIcon sx={{ fontSize: 16 }} />}
                      iconPosition="start"
                      sxProps={{
                        borderRadius: "10px",
                        borderColor: "#E5E7EB",
                        color: "#374151",
                        textTransform: "none",
                        fontWeight: 500,
                        fontSize: "0.84rem",
                        whiteSpace: "nowrap",
                        px: 2,
                        height: "40px",
                        flexShrink: 0,
                        "&:hover": {
                          borderColor: "#D1D5DB",
                          backgroundColor: "background.default",
                        },
                      }}
                    >
                      Generar link
                    </Button>
                  </Box>
                </Box>

                {/* Fecha y Hora */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography component="label" sx={labelSx}>
                      Fecha
                    </Typography>
                    <Controller
                      name={`clases.${index}.fecha`}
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
                              sx: inputSx,
                            },
                          }}
                        />
                      )}
                    />
                  </Box>

                  <Box>
                    <Typography component="label" sx={labelSx}>
                      Hora
                    </Typography>
                    <Controller
                      name={`clases.${index}.hora`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          type="time"
                          size="small"
                          fullWidth
                          sx={inputSx}
                        />
                      )}
                    />
                  </Box>
                </Box>

                {/* Observación o descripción */}
                <Box>
                  <Typography component="label" sx={labelSx}>
                    Observación o descripción
                  </Typography>
                  <Controller
                    name={`clases.${index}.descripcion`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        placeholder="Opcional"
                        sx={inputSx}
                      />
                    )}
                  />
                </Box>

                {/* Grupos * */}
                <Box>
                  <Typography component="label" sx={labelSx}>
                    Grupos *
                  </Typography>
                  <Controller
                    name={`clases.${index}.grupos`}
                    control={control}
                    render={({ field }) => {
                      const selectedList = field.value || [];
                      return (
                        <FormGroup sx={{ gap: 0.25 }}>
                          {grupos.map((grupo, gIdx) => {
                            const isChecked = selectedList.includes(grupo.nombre);
                            return (
                              <FormControlLabel
                                key={`${grupo.nombre}-${gIdx}`}
                                control={
                                  <Checkbox
                                    checked={isChecked}
                                    size="small"
                                    sx={{
                                      color: "#D1D5DB",
                                      "&.Mui-checked": { color: "#111827" },
                                      py: 0.5,
                                    }}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        field.onChange([...selectedList, grupo.nombre]);
                                      } else {
                                        field.onChange(
                                          selectedList.filter((g) => g !== grupo.nombre)
                                        );
                                      }
                                    }}
                                  />
                                }
                                label={
                                  <Typography
                                    sx={{ fontSize: "0.86rem", color: "#374151" }}
                                  >
                                    {grupo.nombre}
                                  </Typography>
                                }
                              />
                            );
                          })}
                        </FormGroup>
                      );
                    }}
                  />
                </Box>
              </Box>
            ))}

            <Box>
              <Button
                variant="outlined"
                onClick={handleAddClase}
                icon={<AddIcon sx={{ fontSize: 16 }} />}
                iconPosition="start"
                sxProps={{
                  borderRadius: "10px",
                  borderColor: "#E5E7EB",
                  color: "#374151",
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "0.85rem",
                  px: 2,
                  "&:hover": {
                    borderColor: "#D1D5DB",
                    backgroundColor: "background.default",
                  },
                }}
              >
                Agregar otra clase
              </Button>
            </Box>
          </Box>
        )}

        <Divider sx={{ mt: 0.5, borderColor: "#F3F4F6" }} />

        {/* Botones inferiores */}
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            justifyContent: "flex-end",
            alignItems: "center",
            pt: 0.5,
          }}
        >
          <Button
            variant="text"
            onClick={onBack}
            disabled={loading}
            icon={<KeyboardArrowLeftIcon />}
            iconPosition="start"
            sxProps={{
              borderRadius: "10px",
              color: "#4B5563",
              textTransform: "none",
              fontWeight: 500,
              fontSize: "0.88rem",
              px: 1.5,
              mr: "auto",
              "&:hover": {
                backgroundColor: "#F3F4F6",
              },
            }}
          >
            Atrás
          </Button>
          <Button
            variant="outlined"
            onClick={onCancel}
            disabled={loading}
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
            onClick={onSubmit}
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
            Crear vigencia
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
};
