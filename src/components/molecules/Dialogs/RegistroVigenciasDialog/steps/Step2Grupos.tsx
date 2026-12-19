import React from "react";
import { Box, Divider, TextField, Typography } from "@mui/material";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import { Controller, useWatch, type Control, type FieldErrors } from "react-hook-form";
import dayjs from "dayjs";
import "dayjs/locale/es";
import Button from "../../../../atoms/Button/Button";
import type { RegistroVigenciaFormData } from "../types";

export interface Step2GruposProps {
  control: Control<RegistroVigenciaFormData>;
  errors: FieldErrors<RegistroVigenciaFormData>;
  onNext: () => void;
  onBack: () => void;
  onCancel: () => void;
}

export const Step2Grupos: React.FC<Step2GruposProps> = ({
  control,
  errors,
  onNext,
  onBack,
  onCancel,
}) => {
  const grupos = useWatch({ control, name: "grupos" }) || [];
  const fechaLimiteCarga = useWatch({ control, name: "fechaLimiteCarga" });

  const formattedDeadline = fechaLimiteCarga
    ? dayjs(fechaLimiteCarga).locale("es").format("DD MMM YYYY")
    : "Sin definir";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Typography sx={{ fontSize: "0.88rem", color: "#4B5563" }}>
        {grupos.length === 1 ? "Se creará " : "Se crearán "}
        <Box component="span" sx={{ fontWeight: 700, color: "#111827" }}>
          {grupos.length} {grupos.length === 1 ? "grupo" : "grupos"}
        </Box>
        . Puedes ajustar el nombre de cada uno.
      </Typography>

      {/* Lista de grupos */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {grupos.map((_, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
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

            <Controller
              name={`grupos.${index}.nombre`}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  placeholder={`Nombre del grupo ${index + 1}`}
                  error={!!errors.grupos?.[index]?.nombre}
                  helperText={errors.grupos?.[index]?.nombre?.message}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      backgroundColor: "#FFFFFF",
                      fontSize: "0.9rem",
                    },
                  }}
                />
              )}
            />
          </Box>
        ))}
      </Box>

      {/* Fecha límite de carga */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
        <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: "#6B7280" }} />
        <Typography sx={{ fontSize: "0.84rem", color: "#6B7280" }}>
          Fecha límite de carga:{" "}
          <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
            {formattedDeadline}
          </Box>
        </Typography>
      </Box>

      <Divider sx={{ mt: 1, borderColor: "#F3F4F6" }} />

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
