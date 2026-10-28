import React, { useEffect } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { Controller, useForm } from "react-hook-form";
import type { RecursosResponse } from '../../../../types/Cursos.interface';
import { useTheme } from '@mui/material/styles';

type ContenidoEvaluacionFormProps = {
    onClose: () => void;
    onBack: () => void;
    onSubmit?: (data: { titulo: string; file: File | null }) => void;
    isEditMode?: boolean;
    recursoData?: RecursosResponse;
}

type FormValues = {
    titulo: string;
    file: File | null;
};

const isZipFile = (file: File): boolean => {
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return name.endsWith('.zip') || type === 'application/zip' || type === 'application/x-zip-compressed';
};

export const ContenidoEvaluacionForm: React.FC<ContenidoEvaluacionFormProps> = ({ onClose, onBack, onSubmit, recursoData, isEditMode = false }) => {
    const theme = useTheme();
    const errorColor = theme.palette.error.main; // Color de error del tema
    const [isSaving, setIsSaving] = React.useState(false);
    
    const { control, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
        defaultValues: {
            titulo: recursoData?.titulo || '',
            file: recursoData?.file || null,
        },
        mode: 'onSubmit',
    });

    useEffect(() => {
        if (recursoData) {
            reset({
                titulo: recursoData.titulo || "",
                file: recursoData.file || null,
            });
        }
    }, [recursoData, reset]);

    const handleBack = () => {
        onBack();
    };

    const handleClose = () => {
        if (!isSaving) {
            onClose();
        }     
    };

    const handleFormSubmit = (data: FormValues) => {
        setIsSaving(true);
        if (onSubmit) {
            onSubmit({ titulo: data.titulo, file: data.file });
        }
        setIsSaving(false);
    };

    return(
        <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    {
                        !isEditMode && (
                            <IconButton size="small" onClick={handleBack} sx={{ color: '#6B7280', p: 0 }} type="button">
                                <ChevronLeftIcon />
                            </IconButton>
                        )
                    }
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', fontSize: '1.1rem', lineHeight: 1.2 }}>
                    Subir archivo
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                    Solo archivos .ZIP
                    </Typography>
                </Box>
                </Stack>
                <IconButton size="small" onClick={handleClose} sx={{ color: '#9CA3AF' }} type="button">
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>

            {/* Formulario */}
            <Stack spacing={3}>
                <Controller
                    name="titulo"
                    control={control}
                    rules={{ required: "Este campo es requerido" }}
                    render={({ field }) => {
                        const hasError = !!errors.titulo;
                        return(
                            <TextField
                                {...field}
                                id="titulo"
                                label="Nombre del elemento *"
                                fullWidth
                                variant="outlined"
                                size="medium"
                                error={hasError}
                                helperText={errors.titulo?.message}
                                sx={{
                                    mb: 0,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        backgroundColor: '#FAFAFA',
                                    },
                                }}
                            />
                        );
                    }}
                />

                {/* Zona Dropzone con Controller para el Archivo */}
                <Controller
                    name="file"
                    control={control}
                    rules={{ 
                        required: "Debes seleccionar un archivo .ZIP",
                        validate: (file) => !file || isZipFile(file) || "Solo se permiten archivos .ZIP"
                    }}
                    render={({ field: { value: selectedFile, onChange } }) => {
                        const fileHasError = !!errors.file;
                        
                        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                            if (e.target.files && e.target.files[0]) {
                                const file = e.target.files[0];
                                if (!isZipFile(file)) {
                                    onChange(null);
                                    e.target.value = '';
                                    return;
                                }
                                onChange(file);
                            }
                            e.target.value = '';
                        };

                        return (
                            <Box>
                                <Box
                                    sx={{
                                        p: 4,
                                        borderRadius: '16px',
                                        border: fileHasError ? `2px dashed ${errorColor}` : '2px dashed #E5E7EB',
                                        backgroundColor: '#FAFAFA',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 1
                                    }}
                                >
                                    <CloudUploadOutlinedIcon sx={{ fontSize: 40, color: fileHasError ? errorColor : '#9CA3AF', mb: 1 }} />
                                    <Typography 
                                        variant="caption" 
                                        sx={{ 
                                            color: selectedFile && !fileHasError ? '#16A34A' : fileHasError ? errorColor : '#9CA3AF', 
                                            mb: 2, 
                                            fontWeight: selectedFile && !fileHasError ? 600 : 400, 
                                            textAlign: 'center' 
                                        }}
                                    >
                                        {selectedFile && !fileHasError 
                                            ? `Archivo seleccionado: ${selectedFile.name}` 
                                            : fileHasError 
                                                ? errors.file?.message 
                                                : 'Solo se permiten archivos .ZIP'}
                                    </Typography>

                                    <Button
                                        variant="outlined"
                                        component="label"
                                        sx={{
                                            borderColor: fileHasError ? errorColor : '#E5E7EB',
                                            color: fileHasError ? errorColor : '#374151',
                                            borderRadius: '10px',
                                            textTransform: 'none',
                                            px: 3,
                                            py: 0.8,
                                            fontWeight: 600,
                                            backgroundColor: '#FFFFFF',
                                            '&:hover': { borderColor: fileHasError ? errorColor : '#D1D5DB', backgroundColor: '#F9FAFB' }
                                        }}
                                    >
                                        Explorar archivos
                                        <input type="file" hidden accept=".zip,application/zip,application/x-zip-compressed" onChange={handleFileChange} />
                                    </Button>
                                </Box>
                            </Box>
                        );
                    }}
                />

                {/* Botones de Acción */}
                <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
                    <Button
                        fullWidth
                        type="button"
                        variant="outlined"
                        onClick={handleBack}
                        disabled={isSaving}
                        sx={{
                            borderColor: '#E5E7EB',
                            color: '#374151',
                            borderRadius: '10px',
                            textTransform: 'none',
                            py: 1.2,
                            fontWeight: 600
                        }}
                    >
                        {!isEditMode ? 'Atrás' : 'Cancelar'}
                    </Button>
                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={isSaving}
                        sx={{
                            backgroundColor: '#B82338',
                            color: '#FFF',
                            borderRadius: '10px',
                            textTransform: 'none',
                            py: 1.2,
                            fontWeight: 600,
                            '&:hover': { backgroundColor: '#991B1B' }
                        }}
                    >
                        {!isEditMode ? 'Guardar elemento' : 'Editar elemento'}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
};