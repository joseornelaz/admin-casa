import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';

type MainPaddingSx = SxProps<Theme>;

interface MainLayoutContextValue {
  mainPadding: MainPaddingSx;
  setMainPadding: (padding: MainPaddingSx) => void;
  resetMainPadding: () => void;
}

// Padding por defecto de tu <main> (16px / 24px / 32px)
export const DEFAULT_MAIN_PADDING: MainPaddingSx = {
  p: { xs: 2, sm: 3, md: 4 },
};

const MainLayoutContext = createContext<MainLayoutContextValue | undefined>(undefined);

export const MainLayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mainPadding, setMainPaddingState] = useState<MainPaddingSx>(DEFAULT_MAIN_PADDING);

  const setMainPadding = useCallback((padding: MainPaddingSx) => {
    setMainPaddingState(padding);
  }, []);

  const resetMainPadding = useCallback(() => {
    setMainPaddingState(DEFAULT_MAIN_PADDING);
  }, []);

  return (
    <MainLayoutContext.Provider value={{ mainPadding, setMainPadding, resetMainPadding }}>
      {children}
    </MainLayoutContext.Provider>
  );
};

export const useMainLayout = (): MainLayoutContextValue => {
  const ctx = useContext(MainLayoutContext);
  if (!ctx) {
    throw new Error('useMainLayout debe usarse dentro de MainLayoutProvider');
  }
  return ctx;
};

/**
 * Hook de conveniencia para modificar el padding de <main> mientras la vista
 * está montada y restaurarlo automáticamente al salir de la ruta.
 */
export const useMainPaddingEffect = (padding: MainPaddingSx) => {
  const { setMainPadding, resetMainPadding } = useMainLayout();

  useEffect(() => {
    setMainPadding(padding);
    return () => {
      resetMainPadding();
    };
  }, [padding, setMainPadding, resetMainPadding]);
};