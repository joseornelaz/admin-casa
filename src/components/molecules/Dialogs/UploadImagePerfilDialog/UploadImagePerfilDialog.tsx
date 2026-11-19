import { Box, Button, DialogContent, styled, Typography } from "@mui/material";
import React, { useEffect, useRef } from "react";
import { Dialog } from "../../../atoms/Dialog/Dialog";
import { CircleStencil, Cropper, type CropperRef } from "react-advanced-cropper";
import 'react-advanced-cropper/dist/style.css';
import type { PreviewFile } from "../../../../types/Perfil.interface";

import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";

type UploadDialogProps = {
    isOpen?: boolean;
    close?: (file: PreviewFile | null) => void;
}

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

export const UploadImagePerfilDialog: React.FC<UploadDialogProps> = ({ isOpen, close }) => {
    const [open, setOpen] = React.useState(false);
    const cropperRef = useRef<CropperRef>(null);
    const [image, setImage] = React.useState<string | null>(null);

    useEffect(() => {
        setOpen(isOpen ?? false);
    }, [isOpen]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };
    
    const handleCrop = () => {
        const canvas = cropperRef.current?.getCanvas();
        if (!canvas) return;

        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], 'cropped-image.png', { type: 'image/png' });
                const preview = URL.createObjectURL(file);

                const result: PreviewFile = {
                    file,
                    preview,
                };
                setImage(null);
                if (close) close(result);
            }
        }, 'image/png');
    };

    const handleClose = () => {
        setOpen(false);
        setImage(null);
        if (close) close(null);
    };

    return(
        <Dialog isOpen={open} sxProps={{ width: '500px', minHeight: '250px', borderRadius: '8px' }}>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {image ? (
                        <Cropper
                            ref={cropperRef}
                            src={image}
                            stencilComponent={CircleStencil}
                            className="cropper"
                            style={{ height: '300px', width: '100%' }}
                            stencilProps={{
                                movable: true,
                                resizable: true,
                            }}
                        />
                    ) : (
                        <Box
                            component="label"
                            sx={{
                                p: 4,
                                borderRadius: '16px',
                                border: '2px dashed #5ce44a',
                                backgroundColor: '#FAFAFA',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                minHeight: '350px',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#F3F4F6'
                                }
                            }}
                        >
                            <PhotoCameraOutlinedIcon sx={{ fontSize: '6rem', color: '#666' }} />

                            <Typography variant="body1" sx={{ color: '#666' }}>
                                Haz clic para seleccionar una imagen de perfil
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#999' }}>
                                (Formatos permitidos: JPG, PNG. Tamaño máximo: 5MB)
                            </Typography>
                            
                            <VisuallyHiddenInput
                                type="file"
                                onChange={handleFileChange}
                                accept="image/*"
                            />
                        </Box>
                    )}

                    {image && (
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handleCrop}
                            tabIndex={-1}
                        >
                            Aceptar
                        </Button>
                    )}
                    
                    <Button
                        fullWidth
                        variant="outlined"
                        onClick={handleClose}
                        tabIndex={-1}
                        color="error"
                    >
                        Cancelar
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
};