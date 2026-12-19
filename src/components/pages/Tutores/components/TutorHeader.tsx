import React from "react";
import { Avatar, Box, IconButton, Paper, Stack, Typography } from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  LocalFireDepartmentOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";

interface TutorHeaderProps {
  sectionTitle: string;
  onPrev?: () => void;
  onNext?: () => void;
  disablePrev?: boolean;
  disableNext?: boolean;
}

export const TutorHeader: React.FC<TutorHeaderProps> = ({
  sectionTitle,
  onPrev,
  onNext,
  disablePrev = false,
  disableNext = false,
}) => {
  return (
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        borderBottom: "1px solid #e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
        bgcolor: "#ffffff",
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: "#2563eb",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          AM
        </Avatar>
        <Box>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconButton
              size="small"
              onClick={onPrev}
              disabled={disablePrev}
              sx={{
                border: "1px solid #e5e7eb",
                borderRadius: 1,
                width: 22,
                height: 22,
              }}
            >
              <ChevronLeft sx={{ fontSize: 15, color: "#6b7280" }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={onNext}
              disabled={disableNext}
              sx={{
                border: "1px solid #e5e7eb",
                borderRadius: 1,
                width: 22,
                height: 22,
              }}
            >
              <ChevronRight sx={{ fontSize: 15, color: "#6b7280" }} />
            </IconButton>
            <Typography variant="body2" sx={{ color: "#6b7280", ml: 0.5 }}>
              Inicio <Box component="span" sx={{ mx: 0.5 }}>&gt;</Box>{" "}
              <Box component="span" sx={{ color: "#111827", fontWeight: 600 }}>
                {sectionTitle}
              </Box>
            </Typography>
          </Stack>
          <Typography variant="caption" sx={{ color: "#6b7280", display: "block", mt: 0.25 }}>
            Tutor · 3 grupos
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.5} alignItems="center">
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.5,
            py: 0.75,
            borderRadius: 2,
            bgcolor: "#fefce8",
            border: "1px solid #fef08a",
          }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              bgcolor: "#fef08a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LocalFireDepartmentOutlined sx={{ fontSize: 17, color: "#ca8a04" }} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: "#6b7280", display: "block", lineHeight: 1.1 }}>
              Mejor racha
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>
              15 días
            </Typography>
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.5,
            py: 0.75,
            borderRadius: 2,
            bgcolor: "#eff6ff",
            border: "1px solid #dbeafe",
          }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              bgcolor: "#dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <WorkspacePremiumOutlined sx={{ fontSize: 17, color: "#2563eb" }} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: "#6b7280", display: "block", lineHeight: 1.1 }}>
              Ranking
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>
              #2{" "}
              <Box component="span" sx={{ fontWeight: 400, color: "#6b7280", fontSize: 12 }}>
                de 28
              </Box>
            </Typography>
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
};
