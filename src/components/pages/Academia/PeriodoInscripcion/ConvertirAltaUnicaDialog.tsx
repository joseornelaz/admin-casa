import React, { useEffect, useState } from "react";
import {
    Box,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    IconButton,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import Button from "../../../atoms/Button/Button";

export interface AltaUnicaAlumno {
    id: number;
    nombre: string;
    matricula?: string;
    correo?: string;
}

interface ConvertirAltaUnicaDialogProps {
    open: boolean;
    onClose: () => void;
    alumnos: AltaUnicaAlumno[];
    rutaFormacion?: string;
    generacion?: string;
    periodoCodigo?: string;
    onConfirm?: (alumnos: AltaUnicaAlumno[]) => void;
    onConfirmAndOpen?: (alumno: AltaUnicaAlumno) => void;
}

export const ConvertirAltaUnicaDialog: React.FC<ConvertirAltaUnicaDialogProps> = ({
    open,
    onClose,
    alumnos,
    rutaFormacion = "IDS Coppel 2022",
    generacion = "2025",
    periodoCodigo = "PERIODO-0001",
    onConfirm,
    onConfirmAndOpen,
}) => {
    const [confirmed, setConfirmed] = useState(false);

    useEffect(() => {
        if (open) {
            setConfirmed(false);
        }
    }, [open]);

    if (alumnos.length === 0) return null;

    const count = alumnos.length;
    const isSingle = count === 1;
    const subtitle = isSingle
        ? alumnos[0].nombre
        : `${count} solicitudes seleccionadas`;
    const alumnosFieldLabel = isSingle ? "Alumno" : "Alumnos";
    const alumnosValue = isSingle ? alumnos[0].nombre : `${count} solicitudes`;

    const handleConfirm = () => {
        if (!confirmed) return;
        onConfirm?.(alumnos);
        onClose();
    };

    const handleConfirmAndOpen = () => {
        if (!confirmed || !isSingle) return;
        onConfirmAndOpen?.(alumnos[0]);
        onClose();
    };

    const summaryRowSx = {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 2,
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "14px",
                    boxShadow:
                        "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
                    maxWidth: "480px",
                },
            }}
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    px: 3,
                    pt: 2.5,
                    pb: 2,
                }}
            >
                <Box>
                    <Typography
                        sx={{
                            fontSize: "17px",
                            fontWeight: 600,
                            color: "#111827",
                            lineHeight: 1.3,
                        }}
                    >
                        Convertir a Alta Única
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: "13px",
                            color: "#6B7280",
                            mt: 0.25,
                        }}
                    >
                        {subtitle}
                    </Typography>
                </Box>
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        color: "#6B7280",
                        mt: -0.5,
                        mr: -1,
                        "&:hover": { backgroundColor: "#F3F4F6", color: "#111827" },
                    }}
                >
                    <CloseIcon sx={{ fontSize: 18 }} />
                </IconButton>
            </DialogTitle>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            <DialogContent sx={{ px: 3, py: 2.5 }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
                    {/* Warning Banner */}
                    <Box
                        sx={{
                            backgroundColor: "#FFF7ED",
                            border: "1px solid #FED7AA",
                            borderRadius: "10px",
                            px: 2,
                            py: 1.5,
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 1.25,
                        }}
                    >
                        <WarningAmberOutlinedIcon
                            sx={{ fontSize: 18, color: "#C25E00", mt: 0.2, flexShrink: 0 }}
                        />
                        <Typography
                            sx={{
                                fontSize: "13px",
                                color: "#9A3412",
                                lineHeight: 1.5,
                            }}
                        >
                            <Box component="span" sx={{ fontWeight: 600 }}>
                                Esta acción crea el registro oficial del alumno.
                            </Box>{" "}
                            Revisa los datos antes de confirmar: corregirlo después requiere
                            apoyo de soporte.
                        </Typography>
                    </Box>

                    {/* Summary Card */}
                    <Box
                        sx={{
                            border: "1px solid #E5E7EB",
                            borderRadius: "10px",
                            px: 2.25,
                            py: 2,
                            backgroundColor: "#FFFFFF",
                            display: "flex",
                            flexDirection: "column",
                            gap: 1.25,
                        }}
                    >
                        <Box sx={summaryRowSx}>
                            <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                                {alumnosFieldLabel}
                            </Typography>
                            <Typography
                                sx={{ fontSize: "13px", fontWeight: 500, color: "#111827" }}
                            >
                                {alumnosValue}
                            </Typography>
                        </Box>

                        <Box sx={summaryRowSx}>
                            <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                                Ruta de formación
                            </Typography>
                            <Typography
                                sx={{ fontSize: "13px", fontWeight: 500, color: "#111827" }}
                            >
                                {rutaFormacion}
                            </Typography>
                        </Box>

                        <Box sx={summaryRowSx}>
                            <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                                Generación
                            </Typography>
                            <Typography
                                sx={{ fontSize: "13px", fontWeight: 500, color: "#111827" }}
                            >
                                {generacion}
                            </Typography>
                        </Box>

                        <Box sx={summaryRowSx}>
                            <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                                Periodo
                            </Typography>
                            <Typography
                                sx={{ fontSize: "13px", fontWeight: 500, color: "#111827" }}
                            >
                                {periodoCodigo}
                            </Typography>
                        </Box>

                        <Box sx={summaryRowSx}>
                            <Typography
                                sx={{ fontSize: "13px", color: "#6B7280", flexShrink: 0 }}
                            >
                                Qué pasa
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: "13px",
                                    fontWeight: 500,
                                    color: "#111827",
                                    textAlign: "right",
                                    maxWidth: "250px",
                                    lineHeight: 1.4,
                                }}
                            >
                                Se crea su Alta Única; si ya tiene una, se agrega esta
                                inscripción
                            </Typography>
                        </Box>
                    </Box>

                    {/* Confirmation Checkbox */}
                    <FormControlLabel
                        control={
                            <Checkbox
                                size="small"
                                checked={confirmed}
                                onChange={(e) => setConfirmed(e.target.checked)}
                                sx={{
                                    color: "#9CA3AF",
                                    "&.Mui-checked": { color: "#111827" },
                                }}
                            />
                        }
                        label={
                            <Typography sx={{ fontSize: "13px", color: "#374151" }}>
                                Revisé los datos y confirmo que son correctos.
                            </Typography>
                        }
                        sx={{ ml: -0.5, mt: -0.5 }}
                    />
                </Box>
            </DialogContent>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            <DialogActions
                sx={{
                    px: 3,
                    py: 2,
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1.25,
                }}
            >
                <Button
                    variant="outlined"
                    onClick={onClose}
                    sxProps={{
                        borderColor: "#E5E7EB",
                        color: "#374151",
                        backgroundColor: "#FFFFFF",
                        borderRadius: "8px",
                        px: 2.25,
                        py: 0.85,
                        fontSize: "13px",
                        fontWeight: 500,
                        textTransform: "none",
                        "&:hover": {
                            borderColor: "#D1D5DB",
                            backgroundColor: "#F9FAFB",
                        },
                    }}
                >
                    Cancelar
                </Button>

                {isSingle && (
                    <Button
                        variant="outlined"
                        onClick={handleConfirmAndOpen}
                        disabled={!confirmed}
                        sxProps={{
                            borderColor: "#E5E7EB",
                            color: "#374151",
                            backgroundColor: "#FFFFFF",
                            borderRadius: "8px",
                            px: 2.25,
                            py: 0.85,
                            fontSize: "13px",
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": {
                                borderColor: "#D1D5DB",
                                backgroundColor: "#F9FAFB",
                            },
                            "&.Mui-disabled": {
                                borderColor: "#E5E7EB",
                                color: "#9CA3AF",
                            },
                        }}
                    >
                        Convertir y abrir Alta Única
                    </Button>
                )}

                <Button
                    onClick={handleConfirm}
                    disabled={!confirmed}
                    sxProps={{
                        backgroundColor: "#111827",
                        color: "#FFFFFF",
                        borderRadius: "8px",
                        px: 2.5,
                        py: 0.85,
                        fontSize: "13px",
                        fontWeight: 600,
                        textTransform: "none",
                        "&:hover": {
                            backgroundColor: "#1F2937",
                        },
                        "&.Mui-disabled": {
                            backgroundColor: "#9CA3AF",
                            color: "#FFFFFF",
                        },
                    }}
                >
                    Convertir
                </Button>
            </DialogActions>
        </Dialog>
    );
};
