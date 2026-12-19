import type { Curso } from '../types/Cursos.interface';
import type { EmpresaPlanesResponse } from '../types/PlanesEstudio.interface';

export const mockEmpresasPlanes: EmpresaPlanesResponse[] = [
  {
    id: 1,
    nombre: 'Universidad Demo Coppel',
    badgeText: 'UDC',
    badgeBgColor: '#DBEAFE',
    badgeTextColor: '#1E40AF',
    programasCount: 2,
    alumnosCount: 340,
    programas: [
      {
        id: 1,
        nombre: 'Licenciatura en Administración (Demo)',
        alumnosCount: 210,
        generacion: '2026-1',
        estado: 'activa',
      },
      {
        id: 2,
        nombre: 'Ingeniería en Sistemas Computacionales (Demo)',
        alumnosCount: 130,
        generacion: '2026-1',
        estado: 'activa',
      },
    ],
  },
  {
    id: 2,
    nombre: 'Instituto Tecnológico Demo',
    badgeText: 'ITD',
    badgeBgColor: '#DCFCE7',
    badgeTextColor: '#166534',
    programasCount: 1,
    alumnosCount: 95,
    programas: [
      {
        id: 3,
        nombre: 'Maestría en Dirección de Proyectos (Demo)',
        alumnosCount: 95,
        generacion: '2026-2',
        estado: 'futura',
      },
    ],
  },
];

export const mockCursosByPlan: Curso[] = [
  {
    id_curso: 101,
    id_profesor: 1,
    id_estado_curso: 1,
    titulo: 'Fundamentos de Administración Estratégica',
    descripcion: 'Curso introductorio sobre planeación, organización y control estratégico.',
    precio: '0.00',
    fecha_creacion: '2026-01-15T10:00:00.000Z',
    fecha_actualizacion: '2026-02-01T12:00:00.000Z',
    id_usuario_modifico: 1,
    eliminado: 0,
    horas: 40,
    idioma: 'Español',
  } as Curso,
  {
    id_curso: 102,
    id_profesor: 2,
    id_estado_curso: 2,
    titulo: 'Finanzas Corporativas I',
    descripcion: 'Análisis de estados financieros, flujo de efectivo y valuación de proyectos.',
    precio: '0.00',
    fecha_creacion: '2026-01-20T09:30:00.000Z',
    fecha_actualizacion: '2026-02-10T16:45:00.000Z',
    id_usuario_modifico: 1,
    eliminado: 0,
    horas: 48,
    idioma: 'Español',
  } as Curso,
  {
    id_curso: 103,
    id_profesor: 1,
    id_estado_curso: 1,
    titulo: 'Liderazgo y Gestión del Talento',
    descripcion: 'Herramientas prácticas para dirigir equipos de alto desempeño.',
    precio: '0.00',
    fecha_creacion: '2026-02-05T14:00:00.000Z',
    fecha_actualizacion: '2026-02-12T11:20:00.000Z',
    id_usuario_modifico: 1,
    eliminado: 0,
    horas: 32,
    idioma: 'Español',
  } as Curso,
];
