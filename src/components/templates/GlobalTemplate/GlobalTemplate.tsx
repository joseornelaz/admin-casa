import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import GlobalHeader from "../../organisms/GlobalHeader/GlobalHeader";
import GlobalSidenav from "../../organisms/GlobalSidenav/GlobalSidenav";
import { useThemeMode } from "../../../themes/theme";
import { MainLayoutProvider, useMainLayout } from "../../../context/MainLayoutContext";

const GlobalTemplateContent: React.FC = () => {
  // Ahora sí está dentro de <MainLayoutProvider>
  const { mainPadding } = useMainLayout();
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
          <GlobalSidenav
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed(!collapsed)}
          />
        </ThemeProvider>

        {/* Canvas de Contenido Principal */}
        <Box
          component="main"
          sx={[
            {
              flex: 1,
              backgroundColor: "background.default",
              overflowY: "auto",
              paddingBottom: "0px !important",
              boxSizing: "border-box",
              transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
            },
            ...(Array.isArray(mainPadding) ? mainPadding : [mainPadding]),
          ]}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export const GlobalTemplate: React.FC = () => {
  return (
    <MainLayoutProvider>
      <GlobalTemplateContent />
    </MainLayoutProvider>
  );
};

export default GlobalTemplate;