import type { LoginResponse, Session, User } from '../types/Authorization.interface';

function toBase64Url(obj: object): string {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function createDummyJwt(usuario = 'ereotorres'): string {
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const payload = toBase64Url({
    sub: 'demo-cognito-sub',
    usuario,
    role: 'ADMIN',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365 * 5, // Válido por 5 años
  });
  return `${header}.${payload}.demo-signature`;
}

export const mockUser: User = {
  uuid: '00000000-0000-0000-0000-000000000001',
  id_usuario: 1,
  sub_cognito: 'demo-cognito-sub',
  correo: 'ereotorres@demo.com',
  usuario: 'ereotorres',
  matricula: null,
  id_tipo_usuario: 1,
  id_plan_estudio: null,
  tipo_usuario: 'Administrador',
  nombre: 'Ereo',
  apellido_paterno: 'Torres',
  apellido_materno: null,
  foto_perfil_url: null,
  nombre_plan: null,
  nombre_empresa: 'Admin Casa (Demo)',
  role: 'ADMIN',
  last_login: new Date().toISOString(),
};

export const mockLoginResponse = (usuario = 'ereotorres'): LoginResponse => {
  const token = createDummyJwt(usuario);
  return {
    accessToken: token,
    refreshToken: token,
    authMethod: 'demo-mock',
    user: {
      ...mockUser,
      usuario: usuario || mockUser.usuario,
    },
  };
};

export const mockActiveSessions: Session[] = [
  {
    id: 1,
    device: 'Chrome on Windows (Demo)',
    location: 'Local / GitHub Pages',
    lastActive: new Date().toISOString(),
    isCurrentSession: true,
  },
];
