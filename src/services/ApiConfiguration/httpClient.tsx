import axios from 'axios';
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { getToken, setToken } from '../../hooks/useLocalStorage';
import * as crypto from '../../utils/crypto';
import { mockAdapter } from '../../mocks/mockAdapter';

const BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

// Extendemos la configuración para evitar bucles infinitos en peticiones reintentadas
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

class httpClient {
  private readonly instance: AxiosInstance;
  private unauthorizedSubscribers: Array<() => void> = [];
  
  // Control para evitar múltiples peticiones simultáneas de refresh token
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.instance = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Vital para enviar y recibir la cookie HttpOnly del Refresh Token
      ...(USE_MOCKS ? { adapter: mockAdapter } : {}),
    });

    this.initializeInterceptors();
  }

  private processQueue(error: any, token: string | null = null): void {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else if (token) {
        prom.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private initializeInterceptors(): void {
    // Interceptor de solicitud: Adjunta el Access Token actual
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const accessToken = getToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    // Interceptor de respuesta con manejo de Refresh Token automático
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;

        // Si el error es 401 y no hemos intentado reintentar esta petición aún
        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
          
          // CORRECCIÓN 1: Evitamos bucle infinito si el endpoint que falla es el propio /auth/refresh o /auth/login
          if (originalRequest.url?.includes('/auth/refresh') || originalRequest.url?.includes('/auth/login')) {
            this.handleUnauthorized();
            return Promise.reject(error);
          }

          if (this.isRefreshing) {
            // Si ya hay un refresco en proceso, encolamos la petición
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return this.instance(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // CORRECCIÓN 2: Apuntamos a la ruta correcta de tu backend (/auth/refresh)
            // La cookie HttpOnly con el Refresh Token viaja automáticamente gracias a withCredentials: true
            const response = await axios.post(
              `${BASE_URL}/auth/refresh`, 
              {}, 
              { withCredentials: true }
            );

            const newAccessToken = response.data.accessToken;
            
            if (newAccessToken) {
              // CORRECCIÓN 3: Descomentamos esto para guardar el nuevo token en localStorage
              setToken(newAccessToken); 
              
              this.instance.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

              this.processQueue(null, newAccessToken);
              this.isRefreshing = false;

              // Reintentamos la petición original con el nuevo token
              return this.instance(originalRequest);
            } else {
              throw new Error('No se pudo obtener el nuevo token');
            }
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            this.isRefreshing = false;
            this.handleUnauthorized();
            return Promise.reject(refreshError);
          }
        }

        // Manejo estándar de otros errores
        if (error.response) {
          console.error('Error response:', error.response.status, error.response.data);
        } else if (error.request) {
          console.error('Error request:', error.request);
        } else {
          console.error('Error message:', error.message);
        }

        return Promise.reject(error);
      }
    );
  }

  private handleUnauthorized(): void {
    console.warn("Sesión expirada o inválida. Notificando suscriptores...");
    this.unauthorizedSubscribers.forEach((cb) => cb());
  }

  public subscribeUnauthorized(callback: () => void): () => void {
    this.unauthorizedSubscribers.push(callback);
    return () => {
      this.unauthorizedSubscribers = this.unauthorizedSubscribers.filter((cb) => cb !== callback);
    };
  }

  public async request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.instance(config);
    return response.data as T;
  }

  public get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'GET', url });
  }

  public post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
    return this.request<T>({
      ...config,
      method: 'POST',
      url,
      data,
      headers: { ...headers, ...(config?.headers || {}) },
    });
  }

  public put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  }

  public delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'DELETE', url, data: config?.data });
  }

  public patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PATCH', url, data });
  }

  public encryptData(data?: unknown) {
    return crypto.encryptData(data);
  }
}

export const apiClient = new httpClient();