import type { LoginResponse, LoginCredentials, PerfilResponse } from '@constants';
import { apiClient } from './ApiConfiguration/httpClient';
import { LOGIN_ENDPOINTS, PERFIL_ENDPOINTS, USUARIOS_ADMIN } from '../types/endpoints';
import { useQuery } from '@tanstack/react-query';

import axios from 'axios';
import type { Session } from '../types/Authorization.interface';

export const authLogin = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    // const encryptedPayload = await apiClient.post<{ data: string }, LoginCredentials>(LOGIN_ENDPOINTS.POST_LOGIN.path, { data: credentials });
    return await apiClient.post<LoginResponse>(LOGIN_ENDPOINTS.POST_LOGIN.path, credentials );
};

export const authLogout = async (): Promise<void> => {
  return await apiClient.post<void>(LOGIN_ENDPOINTS.POST_LOGOUT.path);
};

export const authNewPassword = async (payload: { username: string; newPassword: string; token: string }): Promise<LoginResponse> => {
    const BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
    const { token, ...dataToEncrypt } = payload;

    const encryptedPayload = await apiClient.encryptData(dataToEncrypt);

    const response = await axios.post<LoginResponse>(
        `${BASE_URL}${LOGIN_ENDPOINTS.POST_NEW_PASSWORD.path}`,
        { data: encryptedPayload },
        {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`, // se usa el token manualmente
        },
        }
    );

    return response.data;
};

export const useGetPerfilUsuario = (key: string, options?: { enabled?: boolean }) => {
    return useQuery<PerfilResponse, Error>({
        queryKey: [PERFIL_ENDPOINTS.GET_PERFIL.key, key],
        queryFn: async () => await apiClient.get<PerfilResponse>(`${PERFIL_ENDPOINTS.GET_PERFIL.path}`),
        staleTime: 1000 * 60 * 5, // 5 minutos de stale time
        ...options,
    });
};

export const useGetActiveSessions = (options?: { enabled?: boolean }) => {
    return useQuery<Session[], Error>({
        queryKey: [USUARIOS_ADMIN.GET_SESIONES_ACTIVAS.key],
        queryFn: async () => await apiClient.get<Session[]>(`${USUARIOS_ADMIN.GET_SESIONES_ACTIVAS.path}`),
        staleTime: 1000 * 60 * 5, // 5 minutos de stale time
        ...options,
    });
};

export const revokeSession = async (sessionId: number): Promise<void> => {
    return await apiClient.post<void>(USUARIOS_ADMIN.POST_REVOKE_SESSION.path, { sessionId });
}

export const changePassword = async (payload: { previousPassword: string; newPassword: string }): Promise<void> => {
    return await apiClient.post<void>(LOGIN_ENDPOINTS.POST_CHANGE_PASSWORD.path, payload);
}

export const forgotPassword = async (username: string): Promise<void> => {
    return await apiClient.post<void>(LOGIN_ENDPOINTS.POST_FORGOT_PASSWORD.path, { username });
}

export const confirmNewPassword = async (payload: { username: string; newPassword: string; confirmationCode: string }): Promise<void> => {
    return await apiClient.post<void>(LOGIN_ENDPOINTS.POST_CONFIRM_NEW_PASSWORD.path, payload);
}