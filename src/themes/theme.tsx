import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import type {} from "@mui/x-date-pickers/themeAugmentation";
import CssBaseline from "@mui/material/CssBaseline";

export type ThemeMode = "light" | "dark";

export interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  headerSidenavTheme: Theme;
}

export const THEME_STORAGE_KEY = "themeMode";

// Tema base de la aplicación: siempre MODO CLARO para todas las pantallas, formularios, tablas y vistas
export const baseTheme = createTheme({
  palette: {
    mode: "light",
    background: {
      default: "#F4F3F0",
      paper: "#FFFFFF",
    },
    border: {
      main: "#E5E7EB",
      light: "#EEECEA",
    },
    primary: {
      main: "#30394a",
      50: "#f6f7f9",
      100: "#eff0f6",
      200: "#e2e7f0",
      300: "#d3d9e4",
      400: "#bec6d5",
      500: "#7b8697",
      600: "#4b5e7e",
      700: "#3d4c67",
      800: "#364257",
      900: "#30394a",
    },
    secondary: {
      main: "#dc004e",
    },
    error: {
      main: "#E02B1D",
    },
    warning: {
      main: "#D9A514",
    },
    success: {
      main: "#1F7B5C",
    },
    disabled: {
      main: "#7B8186",
    },
    grey: {
      50: "#E6EFFC",
      100: "#7B8186",
      200: "#758FA8",
      300: "#AAB1B6",
      500: "#231F20",
      600: "#5B6172",
    },
    text: {
      primary: "#231F20",
    },
    white: {
      main: "#ffffff",
      contrastText: "#000000",
    }
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', Roboto, Arial, sans-serif",
    h1: {
      fontWeight: 700,
      fontSize: "40px",
      lineHeight: "32px",
    },
    h2: {
      fontWeight: 700,
      fontSize: "32px",
      lineHeight: "28px",
    },
    h3: {
      fontWeight: 600,
      fontSize: "28px",
      lineHeight: "24px",
    },
    h4: {
      fontWeight: 600,
      fontSize: "24px",
      lineHeight: "20px",
    },
    h5: {
      fontWeight: 600,
      fontSize: "20px",
      lineHeight: "16px",
    },
    h6: {
      fontWeight: 600,
      fontSize: "16px",
      lineHeight: "14px",
    },
    body1: {
      fontWeight: 400,
      fontSize: "16px",
      lineHeight: "14px",
    },
    body2: {
      fontWeight: 400,
      fontSize: "14px",
      lineHeight: "12px",
    },
    body3: {
      fontWeight: 400,
      fontSize: "18px",
      lineHeight: "24px",
    },
    button: {
      fontWeight: 500,
      fontSize: "14px",
      lineHeight: "14px",
    },
    caption: {
      fontWeight: 400,
      fontSize: "14px",
      lineHeight: "16px",
    },
    overline: {
      fontWeight: 400,
      fontSize: "14px",
      lineHeight: "130%",
    },
    code: {
      fontWeight: 400,
      fontSize: "16px",
      lineHeight: "16px",
    },
  },
  components: {
    MuiFormControl: {
      defaultProps: {
        size: "small",
      },
    },
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        body: {
          backgroundColor: theme.palette.background.default
          // theme.palette.primary[100],
        },
      }),
    },
    MuiButton: {
      styleOverrides: {
        contained: {
          backgroundColor: "#191919",
          "&:hover": {
            backgroundColor: "#2e2e2c",
          },
        },
        outlined: ({ theme }) => ({
          backgroundColor: "#FFFFFF",
          borderColor: theme.palette.border.main,
          // height: "30px",
          
          "&:hover": {
            backgroundColor: "#F4F3F0",
            color: "#56554F",
          },
        }),
        root: {
          textTransform: "none",
          height: "30px",
          borderRadius: "8px",
        },
        containedWarning: {
          color: "#fff",
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          height: "40px",
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            minHeight: "42px",
            height: "42px",
            paddingTop: "0px",
            paddingBottom: "0px",
            display: "flex",
            alignItems: "center",
          },
          "& .MuiOutlinedInput-root .MuiAutocomplete-input": {
            height: "42px",
            padding: "0 4px",
            boxSizing: "border-box",
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: "none",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: ({ theme }) => ({
          border: `1px solid ${theme.palette.primary[200]}`,
          backgroundColor: theme.palette.primary[50],
          borderRadius: "6px",
          marginBottom: theme.spacing(2),
          "&:before": {
            display: "none",
          },
          boxShadow: "none",
          "&.Mui-expanded": {
            margin: theme.spacing(2, 0),
          },
          "&.Mui-disabled": {
            backgroundColor: "rgba(0,0,0,0.06)",
            opacity: 1,
            boxShadow: "none",
          },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            opacity: 1,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: "10px",
        },
      },
    },
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: "10px",
          height: "40px",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        fullWidth: true,
        size: "small",
        autoComplete: "new-password",
      },
      styleOverrides: {
        root: ({ theme }) => ({
          "& .MuiInputBase-input": {
            height: "40px",
            padding: "0 14px",
            boxSizing: "border-box",
            borderRadius: "4px",
          },
          "& .MuiInputLabel-root": {
            transform: "translate(14px, 10px) scale(1)",
            "&.Mui-focused, &.MuiFormLabel-filled, &.MuiInputLabel-shrink": {
              transform: "translate(14px, -9px) scale(0.75)",
            },
          },
          "& .Mui-focused .MuiInputAdornment-root .MuiSvgIcon-root": {
            color: theme.palette.primary.main,
          },
          "& .MuiInputAdornment-root .MuiSvgIcon-root": {
            color: theme.palette.primary.main,
          },
        }),
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: ({ theme }) => ({
          marginTop: "0px",
          marginBottom: "0px",
          "&::before, &::after": {
            borderColor: theme.palette.border.main,
          },
        }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          display: "flex",
          justifyContent: "space-around",
        },
        flexContainer: {
          justifyContent: "space-around",
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: "none",
          minWidth: 0,
          flex: 1,
          color: "#C0C0C0",
          "&.Mui-selected": {
            color: theme.palette.primary.main,
          },
          fontWeight: 500,
          fontSize: "16px",
          lineHeight: "24px",
        }),
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: () => ({
          textTransform: "none",
        }),
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1560,
    },
  },
});

// Tema específico para GlobalHeader y GlobalSidenav (soporta modo light y dark)
export const createHeaderSidenavTheme = (mode: ThemeMode): Theme => {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: baseTheme.palette.primary,
      secondary: baseTheme.palette.secondary,
      error: baseTheme.palette.error,
      warning: baseTheme.palette.warning,
      success: baseTheme.palette.success,
      disabled: baseTheme.palette.disabled,
      grey: baseTheme.palette.grey,
      background: {
        default: isDark ? "#0B0C0E" : "#F4F3F0",
        paper: isDark ? "#111315" : "#FFFFFF",
      },
      text: {
        primary: isDark ? "#FFFFFF" : "#111827",
        secondary: isDark ? "#9CA3AF" : "#6B7280",
      },
      divider: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
      action: {
        hover: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.04)",
        selected: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.08)",
      },
      white: {
        main: "#ffffff",
        contrastText: "#000000",
      },
    },
    typography: baseTheme.typography,
    breakpoints: baseTheme.breakpoints,
  });
};

export const darkHeaderSidenavTheme = createHeaderSidenavTheme("dark");
export const lightHeaderSidenavTheme = createHeaderSidenavTheme("light");

export const ThemeContext = createContext<ThemeContextType>({
  mode: "dark",
  toggleTheme: () => {},
  setThemeMode: () => {},
  headerSidenavTheme: darkHeaderSidenavTheme,
});

export const useThemeMode = () => useContext(ThemeContext);

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch {
      // LocalStorage fallback
    }
    return "dark";
  });

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // LocalStorage fallback
      }
      return next;
    });
  }, []);

  const setThemeMode = useCallback((newMode: ThemeMode) => {
    setMode(newMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch {
      // LocalStorage fallback
    }
  }, []);

  const headerSidenavTheme = useMemo(() => createHeaderSidenavTheme(mode), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, setThemeMode, headerSidenavTheme }}>
      <ThemeProvider theme={baseTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};

const theme = baseTheme;
export default theme;