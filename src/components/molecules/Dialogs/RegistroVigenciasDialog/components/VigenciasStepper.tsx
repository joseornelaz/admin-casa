import React from "react";
import { Box, Typography } from "@mui/material";
import type { StepItem } from "../types";

export interface VigenciasStepperProps {
  currentStep: number;
  steps: StepItem[];
  onStepClick?: (stepId: number) => void;
}

export const VigenciasStepper: React.FC<VigenciasStepperProps> = ({
  currentStep,
  steps,
  onStepClick,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        py: 1.5,
        px: { xs: 2, sm: 3.5 },
        borderBottom: "1px solid #F3F4F6",
        userSelect: "none",
      }}
    >
      {steps.map((step, index) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const isLast = index === steps.length - 1;
        const canClick = isCompleted && !!onStepClick;

        return (
          <React.Fragment key={step.id}>
            <Box
              onClick={() => {
                if (canClick) onStepClick(step.id);
              }}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: isActive ? "#EEF2FF" : "transparent",
                borderRadius: "10px",
                px: isActive ? 1.5 : 0.75,
                py: 0.65,
                cursor: canClick ? "pointer" : "default",
                transition: "all 0.2s ease-in-out",
                flexShrink: 0,
                "&:hover": canClick
                  ? {
                      backgroundColor: "#F0FDF4",
                    }
                  : {},
              }}
            >
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  backgroundColor: isActive
                    ? "#2563EB"
                    : isCompleted
                    ? "#DCFCE7"
                    : "#F3F2EE",
                  color: isActive
                    ? "#FFFFFF"
                    : isCompleted
                    ? "#16A34A"
                    : "#6B7280",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {step.id}
              </Box>

              <Typography
                variant="body2"
                sx={{
                  fontWeight: isActive ? 700 : 500,
                  fontSize: "0.84rem",
                  color: isActive ? "#111827" : "#6B7280",
                }}
              >
                {step.label}
              </Typography>
            </Box>

            {!isLast && (
              <Box
                sx={{
                  flex: 1,
                  height: "1px",
                  backgroundColor: "#E5E7EB",
                  minWidth: 16,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};
