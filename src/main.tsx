import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppRouting as router } from './AppRouting';
import './index.css';

import { QueryProvider } from './providers/QueryProvider';
import { StyledEngineProvider } from '@mui/material/styles';
import { RouterProvider } from 'react-router-dom';

import { AppThemeProvider } from './themes/theme';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './providers/NotificationProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <AppThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <StyledEngineProvider injectFirst>
              <RouterProvider router={router} />
            </StyledEngineProvider>
          </NotificationProvider>
        </AuthProvider>
      </AppThemeProvider>
    </QueryProvider>
  </StrictMode>,
);
