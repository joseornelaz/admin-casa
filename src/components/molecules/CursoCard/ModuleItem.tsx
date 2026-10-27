import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import type { RecursosResponse } from "../../../types/Cursos.interface";
import { DeleteRecurso } from "../../../services/CursosService";
import { ConfirmDialog } from "../Dialogs/ConfirmDialog/ConfirmDialog";
import React from "react";
import { EditarRecursoDialog } from "../Dialogs/EditarRecursoDialog/EditarRecursoDialog";
import { useQueryClient } from "@tanstack/react-query";
import { MODULOS_CURSOS } from "../../../types/endpoints";
import Tooltip from "@mui/material/Tooltip";

interface ModuleItemProps {
  title: string;
  item: RecursosResponse;
  moduloId: number;
}

export const ModuleItem: React.FC<ModuleItemProps> = ({ title, item, moduloId }) => {
  const queryClient = useQueryClient();
  const [openConfirmDialog, setOpenConfirmDialog] = React.useState(false);
  const [openEditDialog, setOpenEditDialog] = React.useState(false);

  const handleDelete = async () => {
    await DeleteRecurso(item.id_recurso);
    await queryClient.invalidateQueries({
      queryKey: [MODULOS_CURSOS.GET_LISTAR_RECURSOS_MODULO.key],
    });
    setOpenConfirmDialog(false);
  };

  const handleEdit = () => {
    console.log('Edit item:', item);
    setOpenEditDialog(true);
  };

  const handleView = () => {
    console.log('View item:', item);
    // Aquí puedes agregar la lógica para ver el elemento
  };

  return (
    <Box>
      <Paper elevation={0} sx={{ p: 1.2, px: 2, borderRadius: '12px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <InsertDriveFileOutlinedIcon sx={{ fontSize: 18, color: '#EF4444' }} />
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#1F2937', fontSize: '0.875rem' }}>
            {title}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Ver" arrow>
            <IconButton size="small" onClick={handleView}><VisibilityOutlinedIcon sx={{ fontSize: 16, color: '#9CA3AF' }} /></IconButton>
          </Tooltip>
          <Tooltip title="Editar" arrow>
            <IconButton size="small" onClick={handleEdit}><EditOutlinedIcon sx={{ fontSize: 16, color: '#9CA3AF' }} /></IconButton>
          </Tooltip>
          <Tooltip title="Descargar" arrow>
            <IconButton size="small"><FileDownloadOutlinedIcon sx={{ fontSize: 16, color: '#9CA3AF' }} /></IconButton>
          </Tooltip>
          <Tooltip title="Despublicar" arrow>
            <IconButton size="small"><RocketLaunchOutlinedIcon sx={{ fontSize: 16, color: '#10B981' }} /></IconButton>
          </Tooltip>
          <Tooltip title="Eliminar" arrow>
            <IconButton size="small" onClick={() => setOpenConfirmDialog(true)}><DeleteOutlineOutlinedIcon sx={{ fontSize: 16, color: '#EF4444' }} /></IconButton>
          </Tooltip>
        </Stack>
      </Paper>
      <ConfirmDialog
        isOpen={openConfirmDialog}
        textoAccion="Eliminar recurso"
        textoConfirmacion={`¿Estás seguro de que deseas eliminar el recurso "${title}"?`}
        onClose={() => setOpenConfirmDialog(false)}
        onConfirm={handleDelete}
      />
      <EditarRecursoDialog 
        open={openEditDialog}
        recurso={item}
        onClose={() => setOpenEditDialog(false)}
        moduloId={moduloId}
      />
    </Box>
  );
};