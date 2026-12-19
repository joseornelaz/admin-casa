import React, { useState } from "react";
import {
    Box,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Tooltip,
    Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import ForwardToInboxOutlinedIcon from "@mui/icons-material/ForwardToInboxOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Button from "../../../atoms/Button/Button";

export interface CredencialesAlumno {
    id: number;
    nombre: string;
    matricula: string;
    correo?: string;
    campusUrl?: string;
    usuario?: string;
    contrasenaTemporal?: string;
    ultimoAcceso?: string;
    terminosCondiciones?: string;
}

interface CredencialesAccesoDialogProps {
    open: boolean;
    onClose: () => void;
    alumno: CredencialesAlumno | null;
    onResetPassword?: (alumno: CredencialesAlumno) => void;
    onSendEmail?: (alumno: CredencialesAlumno) => void;
}

export const CredencialesAccesoDialog: React.FC<CredencialesAccesoDialogProps> = ({
    open,
    onClose,
    alumno,
    onResetPassword,
    onSendEmail,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    if (!alumno) return null;

    const campusUrl = alumno.campusUrl ?? "https://campus.ag.edu.mx/login";
    const usuario = alumno.usuario ?? alumno.matricula.toLowerCase();
    const contrasena = alumno.contrasenaTemporal ?? "TempPass2026!";
    const ultimoAcceso = alumno.ultimoAcceso ?? "20 sep 2025, 09:10";
    const terminosCondiciones =
        alumno.terminosCondiciones ?? "Pendientes (límite 16 jul 2026)";

    const handleCopy = (field: string, value: string) => {
        navigator.clipboard?.writeText(value);
        setCopiedField(field);
        setTimeout(() => {
            setCopiedField((prev) => (prev === field ? null : prev));
        }, 1500);
    };

    const actionIconBtnSx = {
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
        width: 38,
        height: 38,
        flexShrink: 0,
        color: "#4B5563",
        "&:hover": {
            backgroundColor: "#F9FAFB",
            borderColor: "#D1D5DB",
        },
    };

    const fieldBoxSx = {
        flex: 1,
        border: "1px solid #D1D5DB",
        borderRadius: "8px",
        px: 1.5,
        height: 38,
        display: "flex",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        overflow: "hidden",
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
                    boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
                    maxWidth: "440px",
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
                        Credenciales de acceso
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: "13px",
                            color: "#6B7280",
                            mt: 0.25,
                        }}
                    >
                        {alumno.nombre} · {alumno.matricula}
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
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {/* URL de Campus Digital */}
                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            URL de Campus Digital
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={fieldBoxSx}>
                                <Typography
                                    sx={{
                                        fontSize: "13.5px",
                                        fontFamily: "monospace",
                                        color: "#111827",
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                    }}
                                >
                                    {campusUrl}
                                </Typography>
                            </Box>
                            <Tooltip
                                title={copiedField === "url" ? "Copiado" : "Copiar URL"}
                                placement="top"
                            >
                                <IconButton
                                    onClick={() => handleCopy("url", campusUrl)}
                                    sx={actionIconBtnSx}
                                >
                                    {copiedField === "url" ? (
                                        <CheckIcon sx={{ fontSize: 16, color: "#059669" }} />
                                    ) : (
                                        <ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
                                    )}
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>

                    {/* Usuario */}
                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            Usuario
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={fieldBoxSx}>
                                <Typography
                                    sx={{
                                        fontSize: "13.5px",
                                        fontFamily: "monospace",
                                        color: "#111827",
                                    }}
                                >
                                    {usuario}
                                </Typography>
                            </Box>
                            <Tooltip
                                title={copiedField === "usuario" ? "Copiado" : "Copiar usuario"}
                                placement="top"
                            >
                                <IconButton
                                    onClick={() => handleCopy("usuario", usuario)}
                                    sx={actionIconBtnSx}
                                >
                                    {copiedField === "usuario" ? (
                                        <CheckIcon sx={{ fontSize: 16, color: "#059669" }} />
                                    ) : (
                                        <ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
                                    )}
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>

                    {/* Contraseña temporal */}
                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            Contraseña temporal
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={fieldBoxSx}>
                                <Typography
                                    sx={{
                                        fontSize: showPassword ? "13.5px" : "16px",
                                        fontFamily: "monospace",
                                        letterSpacing: showPassword ? "normal" : "2px",
                                        color: "#111827",
                                        userSelect: showPassword ? "text" : "none",
                                    }}
                                >
                                    {showPassword ? contrasena : "•••••••••••"}
                                </Typography>
                            </Box>
                            <Tooltip
                                title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                placement="top"
                            >
                                <IconButton
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    sx={actionIconBtnSx}
                                >
                                    {showPassword ? (
                                        <VisibilityOffOutlinedIcon sx={{ fontSize: 17 }} />
                                    ) : (
                                        <VisibilityOutlinedIcon sx={{ fontSize: 17 }} />
                                    )}
                                </IconButton>
                            </Tooltip>
                            <Tooltip
                                title={
                                    copiedField === "password" ? "Copiado" : "Copiar contraseña"
                                }
                                placement="top"
                            >
                                <IconButton
                                    onClick={() => handleCopy("password", contrasena)}
                                    sx={actionIconBtnSx}
                                >
                                    {copiedField === "password" ? (
                                        <CheckIcon sx={{ fontSize: 16, color: "#059669" }} />
                                    ) : (
                                        <ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
                                    )}
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>

                    {/* Metadata */}
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, pt: 0.5 }}>
                        <Typography sx={{ fontSize: "12.5px", color: "#6B7280" }}>
                            Último acceso: {ultimoAcceso}
                        </Typography>
                        <Typography sx={{ fontSize: "12.5px", color: "#6B7280" }}>
                            Términos y condiciones: {terminosCondiciones}
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            <DialogActions
                sx={{
                    px: 3,
                    py: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1.5,
                }}
            >
                <Button
                    variant="outlined"
                    onClick={() => onResetPassword?.(alumno)}
                    sxProps={{
                        borderColor: "#E5E7EB",
                        color: "#374151",
                        backgroundColor: "#FFFFFF",
                        borderRadius: "8px",
                        px: 2,
                        py: 0.85,
                        fontSize: "13px",
                        fontWeight: 500,
                        textTransform: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        "&:hover": {
                            borderColor: "#D1D5DB",
                            backgroundColor: "#F9FAFB",
                        },
                    }}
                >
                    <RefreshOutlinedIcon sx={{ fontSize: 16 }} />
                    Restablecer contraseña
                </Button>

                <Button
                    onClick={() => onSendEmail?.(alumno)}
                    sxProps={{
                        backgroundColor: "#111827",
                        color: "#FFFFFF",
                        borderRadius: "8px",
                        px: 2.25,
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
                    Enviar por correo
                </Button>
            </DialogActions>
        </Dialog>
    );
};
