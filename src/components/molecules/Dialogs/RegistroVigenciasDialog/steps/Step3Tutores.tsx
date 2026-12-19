import React from "react";
import {
  Box,
  Divider,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from "react-hook-form";
import Button from "../../../../atoms/Button/Button";
import type { RegistroVigenciaFormData } from "../types";

export interface Step3TutoresProps {
  control: Control<RegistroVigenciaFormData>;
  errors: FieldErrors<RegistroVigenciaFormData>;
  setValue: UseFormSetValue<RegistroVigenciaFormData>;
  tutores: { id: number; nombre: string }[];
  isLoadingTutores: boolean;
  onNext: () => void;
  onBack: () => void;
  onCancel: () => void;
}

const selectSx = {
  borderRadius: "10px",
  fontSize: "0.9rem",
  backgroundColor: "#FFFFFF",
};

export const Step3Tutores: React.FC<Step3TutoresProps> = ({
  control,
  errors,
  setValue,
  tutores,
  isLoadingTutores,
  onNext,
  onBack,
  onCancel,
}) => {
  const grupos = useWatch({ control, name: "grupos" }) || [];
  const validTutores = tutores.filter((t) => t.id !== 0);

  const handleApplyAll = (tutorId: number) => {
    setValue("tutorGlobal", tutorId);
    grupos.forEach((_, index) => {
      setValue(`grupos.${index}.tutor`, tutorId, { shouldValidate: true });
    });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      {/* Asignar el mismo tutor a todos */}
      <Box>
        <Typography
          component="label"
          sx={{
            fontSize: "0.84rem",
            fontWeight: 500,
            color: "#4B5563",
            mb: 0.75,
            display: "block",
          }}
        >
          Asignar el mismo tutor a todos
        </Typography>
        <Controller
          name="tutorGlobal"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth size="small">
              <Select
                {...field}
                value={field.value ?? 0}
                displayEmpty
                disabled={isLoadingTutores}
                onChange={(e) => handleApplyAll(Number(e.target.value))}
                sx={selectSx}
              >
                <MenuItem value={0} disabled>
                  <Typography sx={{ color: "#6B7280", fontSize: "0.9rem" }}>
                    Elige para aplicar a todos...
                  </Typography>
                </MenuItem>
                {validTutores.map((tutor) => (
                  <MenuItem key={tutor.id} value={tutor.id}>
                    {tutor.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        />
      </Box>

      {/* Lista de grupos con su selector de tutor */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {grupos.map((grupo, index) => {
          const tutorError = errors.grupos?.[index]?.tutor;
          return (
            <Box
              key={index}
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                gap: 1.5,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    backgroundColor: "#F3F2EE",
                    color: "#6B7280",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  G{index + 1}
                </Box>
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    color: "#111827",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {grupo.nombre}
                </Typography>
              </Box>

              <Controller
                name={`grupos.${index}.tutor`}
                control={control}
                render={({ field }) => (
                  <FormControl
                    size="small"
                    error={!!tutorError}
                    sx={{ minWidth: { xs: "100%", sm: 230 } }}
                  >
                    <Select
                      {...field}
                      value={field.value ?? 0}
                      displayEmpty
                      disabled={isLoadingTutores}
                      sx={selectSx}
                    >
                      <MenuItem value={0} disabled>
                        <Typography sx={{ color: "#9CA3AF", fontSize: "0.88rem" }}>
                          Selecciona un tutor...
                        </Typography>
                      </MenuItem>
                      {validTutores.map((tutor) => (
                        <MenuItem key={tutor.id} value={tutor.id}>
                          {tutor.nombre}
                        </MenuItem>
                      ))}
                    </Select>
                    {tutorError && (
                      <FormHelperText sx={{ mx: 0 }}>
                        {tutorError.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Box>
          );
        })}
      </Box>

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
  );
};
