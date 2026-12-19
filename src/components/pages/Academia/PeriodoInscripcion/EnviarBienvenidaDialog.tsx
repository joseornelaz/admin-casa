import React from "react";
import {
    Box,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ForwardToInboxOutlinedIcon from "@mui/icons-material/ForwardToInboxOutlined";
import Button from "../../../atoms/Button/Button";

export interface BienvenidaAlumno {
    id: number;
    nombre: string;
    correo: string;
}

interface EnviarBienvenidaDialogProps {
    open: boolean;
    onClose: () => void;
    alumno?: BienvenidaAlumno | null;
    alumnos?: BienvenidaAlumno[];
    subtitle?: string;
    programaNombre?: string;
    generacion?: string;
    sesionBienvenida?: string;
    inicioPlataforma?: string;
    fechaLimiteTerminos?: string;
    onSend?: (alumnos: BienvenidaAlumno[]) => void;
}

export const EnviarBienvenidaDialog: React.FC<EnviarBienvenidaDialogProps> = ({
    open,
    onClose,
    alumno,
    alumnos,
    subtitle,
    programaNombre = "IDS Coppel 2022",
    generacion = "Generación 2025",
    sesionBienvenida = "10 jul 2026, 18:00 h",
    inicioPlataforma = "9 jul 2026",
    fechaLimiteTerminos = "16 jul 2026",
    onSend,
}) => {
    const destinatarios: BienvenidaAlumno[] =
        alumnos && alumnos.length > 0 ? alumnos : alumno ? [alumno] : [];

    if (destinatarios.length === 0) return null;

    const isMultiple = destinatarios.length > 1;
    const firstAlumno = destinatarios[0];
    const primerNombre = firstAlumno.nombre.split(" ")[0] || firstAlumno.nombre;

    const headerSubtitle =
        subtitle ??
        (isMultiple
            ? `${destinatarios.length} alumnos con bienvenida pendiente`
            : firstAlumno.nombre);

    const paraText = isMultiple
        ? `${destinatarios.length} destinatarios (${destinatarios
              .slice(0, 2)
              .map((a) => a.correo)
              .join(", ")}${destinatarios.length > 2 ? "..." : ""})`
        : firstAlumno.correo;

    const saludoText = isMultiple
        ? "Hola {Nombre del alumno}:"
        : `Hola ${primerNombre}:`;

    const handleSend = () => {
        onSend?.(destinatarios);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "14px",
                    boxShadow:
                        "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
                    maxWidth: "560px",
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
                        Enviar correo de bienvenida
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: "13px",
                            color: "#6B7280",
                            mt: 0.25,
                        }}
                    >
                        {headerSubtitle}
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
                <Box
                    sx={{
                        border: "1px solid #E5E7EB",
                        borderRadius: "10px",
                        overflow: "hidden",
                        backgroundColor: "#FFFFFF",
                    }}
                >
                    {/* Email Header */}
                    <Box
                        sx={{
                            backgroundColor: "#F9FAFB",
                            px: 2,
                            py: 1.5,
                            borderBottom: "1px solid #E5E7EB",
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.5,
                        }}
                    >
                        <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                            <Box
                                component="span"
                                sx={{ fontWeight: 600, color: "#374151", mr: 0.75 }}
                            >
                                Para:
                            </Box>
                            {paraText}
                        </Typography>
                        <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                            <Box
                                component="span"
                                sx={{ fontWeight: 600, color: "#374151", mr: 0.75 }}
                            >
                                Asunto:
                            </Box>
                            Bienvenido a Campus Digital · {programaNombre}
                        </Typography>
                    </Box>

                    {/* Email Body */}
                    <Box
                        sx={{
                            p: 2.25,
                            display: "flex",
                            flexDirection: "column",
                            gap: 1.75,
                            color: "#374151",
                            fontSize: "13.5px",
                            lineHeight: 1.6,
                        }}
                    >
                        <Typography sx={{ fontSize: "13.5px", color: "#374151" }}>
                            {saludoText}
                        </Typography>

                        <Typography sx={{ fontSize: "13.5px", color: "#374151", lineHeight: 1.6 }}>
                            Tu inscripción a{" "}
                            <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
                                {programaNombre}
                            </Box>{" "}
                            ({generacion}) fue confirmada. Tus credenciales de acceso a Campus
                            Digital vienen incluidas en este correo.
                        </Typography>

                        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                            <Typography sx={{ fontSize: "13.5px", color: "#374151" }}>
                                Sesión de bienvenida:{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
                                    {sesionBienvenida}
                                </Box>
                            </Typography>
                            <Typography sx={{ fontSize: "13.5px", color: "#374151" }}>
                                Inicio en plataforma:{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
                                    {inicioPlataforma}
                                </Box>
                            </Typography>
                            <Typography sx={{ fontSize: "13.5px", color: "#374151" }}>
                                Fecha límite para aceptar términos y condiciones:{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
                                    {fechaLimiteTerminos}
                                </Box>
                            </Typography>
                        </Box>
                    </Box>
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

                <Button
                    onClick={handleSend}
                    sxProps={{
                        backgroundColor: "#111827",
                        color: "#FFFFFF",
                        borderRadius: "8px",
                        px: 2.5,
                        py: 0.85,
                        fontSize: "13px",
                        fontWeight: 600,
                        textTransform: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        "&:hover": {
                            backgroundColor: "#1F2937",
                        },
                    }}
                >
                    <ForwardToInboxOutlinedIcon sx={{ fontSize: 16 }} />
                    {isMultiple ? `Enviar a ${destinatarios.length}` : "Enviar"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
