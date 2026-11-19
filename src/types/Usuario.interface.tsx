export type RolUsuario = "Administrador" | "Asesor" | "Docente" | "Tutor" | "Coordinador";
export type EstatusUsuario = "Activo" | "Inactivo";

export interface UsuarioRow {
  id: number;
  nombre: string;
  iniciales: string;
  avatarBg?: string;
  avatarColor?: string;
  correo: string;
  rolPrincipal: RolUsuario;
  organizacion: string;
  estatus: EstatusUsuario;
  ultAcceso: string;
}

export interface UsuariosFilterParams {
  searchText: string;
  rol: string;
  estatus: string;
  organizacion: string;
}


export type TipoUsuario = "Personal interno" | "Colaborador externo";
export type EstadoUsuario = "Activo" | "Inactivo";
export type NivelAcceso = "Básico" | "Estándar" | "Avanzado";

export interface NuevoUsuario {
  nombre: string;
  correo: string;
  telefono: string;
  tipoUsuario: TipoUsuario;
  estado: EstadoUsuario;
  rol: RolUsuario;
  permisos: string[];
  nivelAcceso: NivelAcceso;
  campus: string;
  programa: string;
  unidadAcademica: string;
}

export interface HistorialActividad {
    actionType: string;
    description: string;    
    timeAgo:  string;
}
