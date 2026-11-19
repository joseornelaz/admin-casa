import { useEffect, useState } from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import List from "@mui/material/List";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import LaptopOutlinedIcon from "@mui/icons-material/LaptopOutlined";
import SmartphoneOutlinedIcon from "@mui/icons-material/SmartphoneOutlined";
import { useGetActiveSessions, revokeSession, changePassword } from "../../../services/AuthService";
import { Collapse, TextField } from "@mui/material";
import { useNotification } from "../../../providers/NotificationProvider";

const cardStyle = {
  p: 3,
  borderRadius: "16px",
  border: "1px solid #EAEAEA",
  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.02)",
  backgroundColor: "#FFFFFF",
};

interface Session {
  id: number;
  device: string; // Ej: "Chrome · macOS" o "Safari · iPhone"
  location: string;
  lastActive: string;
  isCurrentSession: boolean;
}

export const SeguridadSesion = () => {
    const notification = useNotification();
    const [sessions, setSessions] = useState<Session[]>([]);
    const { data: sessionsData, isLoading } = useGetActiveSessions();
    const [openPasswordForm, setOpenPasswordForm] = useState(false);
    const [previousPassword, setPreviousPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const notShow = true;

  useEffect(() => {    
    setSessions(sessionsData || []);
    
  }, [sessionsData]);

  // Función para revocar / cerrar una sesión específica
  const handleRevoke = async (sessionId: number) => {
    try {
      await revokeSession(sessionId);
      // Filtramos la sesión cerrada localmente para actualizar la UI al instante
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (error) {
      console.error("Error al cerrar la sesión", error);
    }
  };

  // Función auxiliar para determinar si es móvil o laptop basándose en el string del dispositivo
  const renderDeviceIcon = (deviceName: string) => {
    const isMobile = /iphone|ipad|android|mobile/i.test(deviceName);
    return isMobile ? <SmartphoneOutlinedIcon fontSize="small" /> : <LaptopOutlinedIcon fontSize="small" />;
  };

  const handleOpenPasswordForm = () => {
    setOpenPasswordForm((prev) => !prev);
  };

  const handleChangePassword = async () => {
    try {
      await changePassword({ previousPassword, newPassword });
      // Aquí podrías agregar lógica adicional, como mostrar un mensaje de éxito
      setOpenPasswordForm(false); // Cerramos el formulario al cambiar la contraseña exitosamente
      setPreviousPassword("");
      setNewPassword("");
        notification.showNotification("Contraseña cambiada exitosamente", "success");
    } catch (error) {
      console.error("Error al cambiar la contraseña", error);
    }
  };

  return (
    <Paper sx={cardStyle}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
        Seguridad y sesión
      </Typography>

      {/* Contraseña */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1.5 }}>
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600, fontSize: "0.95rem", mb: 1 }}>
            Contraseña
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.85rem" }}>
            Última actualización hace 3 meses
          </Typography>
        </Box>
        <Button 
          variant="outlined" 
          size="small" 
          onClick={handleOpenPasswordForm}
          aria-expanded={openPasswordForm}
          aria-controls="password-collapse-section"
          sx={[
            !openPasswordForm && { textTransform: "none", borderRadius: "8px", color: "#444", borderColor: "#D0D0D0" },
            openPasswordForm && { width: "80px", textTransform: "none", borderRadius: "8px", color: "#FFFFFF", borderColor: "#B91C1C", backgroundColor: "#B91C1C", "&:hover": { backgroundColor: "#B91C1C" } }
          ]}
        >
          {openPasswordForm ? "Cancelar" : "Cambiar contraseña"}
        </Button>
      </Box>
      <Collapse in={openPasswordForm} timeout="auto" unmountOnExit>
        <Box 
          id="password-collapse-section"
          sx={{ 
            display: "flex", 
            gap: 2, // Espaciado limpio entre inputs
            pt: 2,  // Padding superior para que respire al abrirse
            pb: 1 
          }}
        >
          <TextField
            label="Contraseña actual *"
            placeholder="Contraseña actual"
            type="password"
            autoFocus
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            onChange={(e) => setPreviousPassword(e.target.value)}
            value={previousPassword}
          />
          <TextField
            label="Nueva contraseña *"
            placeholder="Nueva contraseña"
            type="password"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            onChange={(e) => setNewPassword(e.target.value)}
            value={newPassword}
          />
          <Button
            onClick={handleChangePassword}
            variant="contained"
            sx={{ width: "150px", textTransform: "none", borderRadius: "8px" }}
          >
            Guardar
          </Button>
        </Box>
      </Collapse>

      <Divider sx={{ my: 1.5 }} />

      {/* Autenticación de dos factores */}
      {
        !notShow && (
          <>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1.5 }}>
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                    Autenticación de dos factores
                  </Typography>
                  <Chip label="• Desactivada" size="small" sx={{ bgcolor: "#F0F0F0", color: "#666", height: 22, fontSize: "0.75rem" }} />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.85rem", mt: 0.5 }}>
                  Agrega una capa extra de seguridad a tu cuenta
                </Typography>
              </Box>
              <Button variant="outlined" size="small" sx={{ textTransform: "none", borderRadius: "8px", color: "#444", borderColor: "#D0D0D0" }}>
                Activar
              </Button>
            </Box>
            
            <Alert
              severity="warning"
              icon={<WarningAmberOutlinedIcon fontSize="inherit" />}
              sx={{
                mt: 2,
                mb: 3,
                borderRadius: "10px",
                backgroundColor: "#FFFBEB",
                color: "#B45309",
                border: "1px solid #FCD34D",
                "& .MuiAlert-icon": { color: "#B45309" },
                fontSize: "0.85rem",
              }}
            >
              Tu cuenta tiene acceso global sin una segunda capa de verificación. Activa 2FA para reducir el riesgo de acceso no autorizado.
            </Alert>
          </>
        )
      }
          

      {/* Sesiones activas */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="body1" sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
          Sesiones activas
        </Typography>
      </Box>

      <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {isLoading ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
            Cargando sesiones...
          </Typography>
        ) : sessions.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
            No hay sesiones activas registradas.
          </Typography>
        ) : (
          sessions.map((session) => (
            <Paper
              key={session.id}
              variant="outlined"
              sx={{ p: 1.5, borderRadius: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", borderColor: "#F0F0F0" }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar sx={{ bgcolor: "#F3F4F6", color: "#666", width: 36, height: 36, borderRadius: "8px" }}>
                  {renderDeviceIcon(session.device)}
                </Avatar>
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{session.device}</Typography>
                    {session.isCurrentSession && (
                      <Chip label="Esta sesión" size="small" sx={{ bgcolor: "#DCFCE7", color: "#15803D", height: 20, fontSize: "0.7rem", fontWeight: 700 }} />
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {session.location} · {new Date(session.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Box>
              </Box>

              {!session.isCurrentSession && (
                <Button
                  size="small"
                  color="inherit"
                  onClick={() => handleRevoke(session.id)}
                  sx={{ textTransform: "none", color: "#666", fontSize: "0.8rem" }}
                >
                  Cerrar
                </Button>
              )}
            </Paper>
          ))
        )}
      </List>
    </Paper>
  );
};