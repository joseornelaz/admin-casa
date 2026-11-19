import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import Divider from "@mui/material/Divider"
import Box from "@mui/material/Box"
import React from "react"
import { GetHistorialActividad } from "../../../services/UsuariosService"
import { useAuth } from "../../../hooks"

const cardStyle = {
  p: 3,
  borderRadius: "16px",
  border: "1px solid #EAEAEA",
  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
  backgroundColor: "#FFFFFF",
};

export const HistorialActividad = () => {
    const {user} = useAuth();

    const { data: historialActividad, isLoading } = GetHistorialActividad(user?.id_usuario || 0, { enabled: true });

    return(
        <Paper sx={cardStyle}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Historial de actividad
            </Typography>
            <Paper variant="outlined" sx={{ borderRadius: "12px", overflow: "hidden", borderColor: "#EAEAEA" }}>
                {
                    isLoading ? (
                        <Typography variant="body2" sx={{ p: 2, color: "#888" }}>
                            Cargando historial de actividad...
                        </Typography>
                    ) : (
                        <List disablePadding>
                            {                
                            historialActividad && historialActividad.map((item, index, array) => (
                                <React.Fragment key={index}>
                                    <ListItem sx={{ py: 2, px: 2, display: "flex", justifyContent: "space-between" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                            <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#666" }} />
                                            <Typography variant="body2" sx={{ fontWeight: 500, color: "#333" }}>
                                            {item.description}
                                            </Typography>
                                        </Box>
                                        <Typography variant="caption" sx={{ color: "#888" }}>
                                            {item.timeAgo}
                                        </Typography>
                                        
                                    </ListItem>
                                    {index < array.length - 1 && <Divider sx={{m:0}} />}
                                </React.Fragment>
                            ))}
                        </List>
                    )
                }
            </Paper>
        </Paper>
    )
}