import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import GlobalHeader from "../../organisms/GlobalHeader/GlobalHeader";
import GlobalSidenav from "../../organisms/GlobalSidenav/GlobalSidenav";
import { useThemeMode } from "../../../themes/theme";

export const GlobalTemplate: React.FC = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const { headerSidenavTheme } = useThemeMode();

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header Superior Fijo (Aplica modo light/dark sólo al Header) */}
      <ThemeProvider theme={headerSidenavTheme}>
        <GlobalHeader />
      </ThemeProvider>

      {/* Cuerpo Principal: Sidenav + Áreas de Contenido */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          height: "calc(100vh - 56px)",
          overflow: "hidden",
        }}
      >
        {/* Sidenav Izquierdo (Aplica modo light/dark sólo al Sidenav) */}
        <ThemeProvider theme={headerSidenavTheme}>
          <GlobalSidenav collapsed={collapsed} onToggleCollapse={() => setCollapsed(!collapsed)} />
        </ThemeProvider>

        {/* Canvas de Contenido Principal (Mantiene SIEMPRE el tema claro original de la aplicación para todos los demás componentes) */}
        <Box
          component="main"
          sx={{
            flex: 1,
            backgroundColor: "#F9FAFB",
            overflowY: "auto",
            p: { xs: 2, sm: 3, md: 4 },
            paddingBottom: "0px !important", // Evita que el padding inferior afecte al scroll
            boxSizing: "border-box",
            transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default GlobalTemplate;
