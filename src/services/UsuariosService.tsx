import { useQuery } from "@tanstack/react-query";
import { USUARIOS_ADMIN } from "../types/endpoints";
import { apiClient } from "./ApiConfiguration/httpClient";
import type { User } from "@constants";
import type { HistorialActividad } from "../types/Usuario.interface";

export const GetUsuarios = (options?: { enabled?: boolean }) => {
    return useQuery<User[], Error>({
        queryKey: [USUARIOS_ADMIN.GET_USUARIOS.key],
        queryFn: () => apiClient.get<User[]>(`${USUARIOS_ADMIN.GET_USUARIOS.path}`),
        staleTime: 1000 * 60 * 10, // 10 minutos de stale time
        ...options
    });
}

export const GetUsuarioById = (id: number, options?: { enabled?: boolean }) => {
    return useQuery<User, Error>({
        queryKey: [USUARIOS_ADMIN.GET_USUARIOS_BY_ID.key, id],
        queryFn: () => apiClient.get<User>(`${USUARIOS_ADMIN.GET_USUARIOS_BY_ID.path.replace(':id', String(id))}`),
        staleTime: 0, // sin stale time
        ...options
    });
}

export const UpdateFotoPerfil = async (id: number, file: File): Promise<User> => {
    const formData = new FormData();
    formData.append('foto_perfil', file);

    const response = await apiClient.put<User>(
        `${USUARIOS_ADMIN.PUT_ACTUALIZAR_FOTO_PERFIL.path.replace(':id', String(id))}`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );

    return response;
}

export const GetHistorialActividad = (id: number, options?: { enabled?: boolean }) => {
    return useQuery<HistorialActividad[], Error>({
        queryKey: [USUARIOS_ADMIN.GET_HISTORIAL_ACTIVIDAD.key, id],
        queryFn: () => apiClient.get<HistorialActividad[]>(`${USUARIOS_ADMIN.GET_HISTORIAL_ACTIVIDAD.path.replace(':id', String(id))}`),
        staleTime: 1000 * 60 * 5, // 5 minutos de stale time
        ...options
    });
}