import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { LOGIN_ENDPOINTS, PERFIL_ENDPOINTS, PLANES_ESTUDIO, USUARIOS_ADMIN } from '../types/endpoints';
import { mockActiveSessions, mockLoginResponse, mockUser } from './authMocks';
import { mockCursosByPlan, mockEmpresasPlanes } from './academiaMocks';

type MockHandler = (config: InternalAxiosRequestConfig) => unknown;

/**
 * Diccionario de rutas mockeadas para el modo demo (GitHub Pages).
 * Agrega aquí nuevas rutas con el formato: 'METHOD /ruta': (config) => respuesta
 */
const MOCK_ROUTES: Record<string, MockHandler> = {
  [`POST ${LOGIN_ENDPOINTS.POST_LOGIN.path}`]: (config) => {
    let usuario = 'ereotorres';
    try {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      if (body?.usuario) usuario = body.usuario;
    } catch {
      // Si el body viene encriptado o no es JSON, usamos el usuario demo por defecto
    }
    return mockLoginResponse(usuario);
  },
  [`POST ${LOGIN_ENDPOINTS.POST_LOGOUT.path}`]: () => ({ ok: true }),
  [`GET ${PERFIL_ENDPOINTS.GET_PERFIL.path}`]: () => mockUser,
  [`GET ${USUARIOS_ADMIN.GET_SESIONES_ACTIVAS.path}`]: () => mockActiveSessions,
  [`GET ${PLANES_ESTUDIO.GET_PLANES_ESTUDIO_TOTAL_ALUMNOS.path}`]: () => mockEmpresasPlanes,
};

const MOCK_PATTERN_ROUTES: Array<{ method: string; pattern: RegExp; handler: MockHandler }> = [
  {
    method: 'GET',
    pattern: /^\/cursos\/planes\/\d+$/,
    handler: () => mockCursosByPlan,
  },
];

function normalizePath(config: InternalAxiosRequestConfig): string {
  let url = config.url || '';
  if (config.baseURL && url.startsWith(config.baseURL)) {
    url = url.slice(config.baseURL.length);
  }
  const [path] = url.split('?');
  return path.startsWith('/') ? path : `/${path}`;
}

export async function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const method = (config.method || 'get').toUpperCase();
  const path = normalizePath(config);
  const routeKey = `${method} ${path}`;

  // Simula latencia breve de red para que se aprecien loaders/spinners del diseño
  await new Promise((resolve) => setTimeout(resolve, 200));

  const handler =
    MOCK_ROUTES[routeKey] ??
    MOCK_PATTERN_ROUTES.find((r) => r.method === method && r.pattern.test(path))?.handler;
  if (handler) {
    return {
      data: handler(config),
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  }

  console.warn(`[MOCK] Ruta sin mock configurado: ${routeKey}. Agrega su respuesta en src/mocks/mockAdapter.ts`);
  return {
    data: [],
    status: 200,
    statusText: 'OK (Mock fallback)',
    headers: {},
    config,
  };
}
