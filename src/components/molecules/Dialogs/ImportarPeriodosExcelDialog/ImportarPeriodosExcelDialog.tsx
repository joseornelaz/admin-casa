import React, { useRef, useState } from "react";
import {
    Box,
    DialogContent,
    Divider,
    IconButton,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import Button from "../../../atoms/Button/Button";
import { Dialog } from "../../../atoms/Dialog/Dialog";

type ImportarPeriodosExcelDialogProps = {
    isOpen: boolean;
    onClose: () => void;
    onFileSelect?: (file: File) => void;
    onDownloadTemplate?: () => void;
    onUseSampleFile?: () => void;
};

export const ImportarPeriodosExcelDialog: React.FC<ImportarPeriodosExcelDialogProps> = ({
    isOpen,
    onClose,
    onFileSelect,
    onDownloadTemplate,
    onUseSampleFile,
}) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleFile = (file?: File) => {
        if (!file) return;
        setSelectedFile(file);
        onFileSelect?.(file);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        handleFile(file);
    };

    const handleClose = () => {
        setSelectedFile(null);
        onClose();
    };

    return (
        <Dialog
            isOpen={isOpen}
            sxProps={{
                margin: "16px",
                width: "100%",
                maxWidth: "740px",
                borderRadius: "16px",
                backgroundColor: "#FFFFFF",
                overflow: "hidden",
            }}
        >
            <DialogContent sx={{ p: 0 }}>
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        px: 3,
                        py: 2.25,
                    }}
                >
                    <Box>
                        <Typography sx={{ fontSize: "17px", fontWeight: 600, color: "#111827", lineHeight: 1.3 }}>
                            Importar periodos desde Excel
                        </Typography>
                        <Typography sx={{ fontSize: "13px", color: "#6B7280", mt: 0.25 }}>
                            El periodo y sus solicitudes se crean a partir del archivo
                        </Typography>
                    </Box>
                    <IconButton size="small" onClick={handleClose} aria-label="Cerrar">
                        <CloseIcon sx={{ fontSize: 18, color: "#6B7280" }} />
                    </IconButton>
                </Box>

                <Divider sx={{ borderColor: "#E5E7EB" }} />

                {/* Contenido */}
                <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        hidden
                        onChange={(e) => handleFile(e.target.files?.[0])}
                    />

                    {/* Zona Drag & Drop */}
                    <Box
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        sx={{
                            border: `1.5px dashed ${isDragging ? "#16A34A" : "#D1D5DB"}`,
                            borderRadius: "12px",
                            backgroundColor: isDragging ? "#F0FDF4" : "#FAFAFA",
                            py: 5,
                            px: 3,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            "&:hover": {
                                borderColor: "#9CA3AF",
                                backgroundColor: "#F3F4F6",
                            },
                        }}
                    >
                        <UploadFileOutlinedIcon sx={{ fontSize: 32, color: "#16A34A", mb: 1.5 }} />
                        <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#111827", mb: 0.5 }}>
                            {selectedFile
                                ? `Archivo seleccionado: ${selectedFile.name}`
                                : "Arrastra el archivo de periodos o haz clic para seleccionarlo"}
                        </Typography>
                        <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>
                            Formatos .xlsx, .xls o .csv · Una hoja con la columna «Periodo» para agrupar a los alumnos · hasta 10 periodos por archivo
                        </Typography>
                    </Box>

                    {/* Botones secundarios */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
                        <Button
                            variant="outlined"
                            onClick={()=> onDownloadTemplate?.()}
                            iconPosition="start"
                            icon={<FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />}
                        >
                            Descargar plantilla
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => onUseSampleFile?.()}
                            iconPosition="start"
                            icon={<DescriptionOutlinedIcon sx={{ fontSize: 17 }} />}
                        >
                            Usar archivo de ejemplo
                        </Button>
                    </Box>
                </Box>

                <Divider sx={{ borderColor: "#E5E7EB" }} />

                {/* Footer */}
                <Box sx={{ px: 3, py: 2, display: "flex", justifyContent: "flex-end" }}>
                    <Button variant="outlined" onClick={handleClose}>
                        Cancelar
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
};
