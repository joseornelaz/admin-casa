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
    TextField,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Button from "../../../atoms/Button/Button";

export interface ContactoAlumno {
    id: number;
    nombre: string;
    correo: string;
    telefono: string;
}

interface EditarDatosContactoDialogProps {
    open: boolean;
    onClose: () => void;
    alumno: ContactoAlumno | null;
    onSave?: (
        data: ContactoAlumno & { reenviarBienvenida: boolean }
    ) => void;
}

export const EditarDatosContactoDialog: React.FC<EditarDatosContactoDialogProps> = ({
    open,
    onClose,
    alumno,
    onSave,
}) => {
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [telefono, setTelefono] = useState("");
    const [reenviarBienvenida, setReenviarBienvenida] = useState(false);

    useEffect(() => {
        if (alumno && open) {
            setNombre(alumno.nombre);
            setCorreo(alumno.correo);
            setTelefono(alumno.telefono);
            setReenviarBienvenida(false);
        }
    }, [alumno, open]);

    if (!alumno) return null;

    const handleSave = () => {
        onSave?.({
            id: alumno.id,
            nombre: nombre.trim(),
            correo: correo.trim(),
            telefono: telefono.trim(),
            reenviarBienvenida,
        });
        onClose();
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
            backgroundColor: "#FFFFFF",
            fontSize: "13.5px",
            color: "#111827",
            "& fieldset": {
                borderColor: "#D1D5DB",
            },
            "&:hover fieldset": {
                borderColor: "#9CA3AF",
            },
            "&.Mui-focused fieldset": {
                borderColor: "#111827",
                borderWidth: "1px",
            },
        },
        "& .MuiOutlinedInput-input": {
            py: "9px",
            px: "12px",
        },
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
                    maxWidth: "460px",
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
                        Editar datos de contacto
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: "13px",
                            color: "#6B7280",
                            mt: 0.25,
                        }}
                    >
                        Corrige los datos capturados por el alumno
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
                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            Nombre completo
                        </Typography>
                        <TextField
                            fullWidth
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            placeholder="Nombre completo"
                            sx={inputSx}
                        />
                    </Box>

                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            Correo electrónico
                        </Typography>
                        <TextField
                            fullWidth
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            placeholder="correo@ejemplo.com"
                            sx={inputSx}
                        />
                    </Box>

                    <Box>
                        <Typography
                            sx={{
                                fontSize: "12.5px",
                                fontWeight: 500,
                                color: "#4B5563",
                                mb: 0.75,
                            }}
                        >
                            Teléfono
                        </Typography>
                        <TextField
                            fullWidth
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            placeholder="Teléfono"
                            sx={inputSx}
                        />
                    </Box>

                    <FormControlLabel
                        control={
                            <Checkbox
                                size="small"
                                checked={reenviarBienvenida}
                                onChange={(e) => setReenviarBienvenida(e.target.checked)}
                                sx={{
                                    color: "#9CA3AF",
                                    "&.Mui-checked": { color: "#111827" },
                                }}
                            />
                        }
                        label={
                            <Typography sx={{ fontSize: "13px", color: "#374151" }}>
                                Reenviar correo de bienvenida al nuevo correo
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

                <Button
                    onClick={handleSave}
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
                    }}
                >
                    Guardar cambios
                </Button>
            </DialogActions>
        </Dialog>
    );
};
