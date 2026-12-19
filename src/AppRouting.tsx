// , createBrowserRouter
import { createHashRouter } from "react-router-dom";
import App from "./App";
// import MainTemplate from "./components/templates/MainTemplate/MainTemplate";
import { AppRoutingPaths } from "@constants";
import * as Component from "@components";
import { ProtectedRoute } from "./components/templates/ProtectedRoute";


export const AppRouting = createHashRouter([
    {
        path: '/',
        Component: App,
        children: [
            {
                index: true,
                Component: Component.Login
            },
            {
                path: AppRoutingPaths.SELECCION_ESPACIO,
                Component: Component.SeleccionEspacio
            },
            {
                Component: ProtectedRoute,
                children: [
                    {
                        Component: Component.GlobalTemplate,
                        children: [
                            {
                                path: AppRoutingPaths.HOME,
                                Component: Component.Home
                            },
                            {
                                path: AppRoutingPaths.GRUPOS,
                                Component: Component.Grupos
                            },
                            {
                                path: AppRoutingPaths.ACTIVIDADES,
                                Component: Component.Actividades
                            },
                            {
                                path: AppRoutingPaths.FOROS,
                                Component: Component.Foros
                            },
                            {
                                path: AppRoutingPaths.VIGENCIAS,
                                Component: Component.Vigencias
                            },
                            {
                                path: AppRoutingPaths.VIGENCIAS_DETALLE,
                                Component: Component.VigenciasDetalles
                            },
                            {
                                path: AppRoutingPaths.ALTA_UNICA,
                                Component: Component.AltaUnica
                            },
                            {
                                path: AppRoutingPaths.ALTA_UNICA_NUEVA,
                                Component: Component.NuevaAltaUnica
                            },
                            {
                                path: AppRoutingPaths.CONSULTA,
                                Component: Component.Consultas
                            },
                            {
                                path: AppRoutingPaths.HISTORIAL_CAMBIOS,
                                Component: Component.HistorialCambios
                            },
                            {
                                path: AppRoutingPaths.EVALUACIONES,
                                Component: Component.Evaluaciones
                            },
                            {
                                path: AppRoutingPaths.PERIODOS,
                                Component: Component.PeriodoInscripcion
                            },
                            {
                                path: AppRoutingPaths.CURSOS,
                                Component: Component.Cursos
                            },
                            {
                                path: AppRoutingPaths.EDITAR_GRUPO,
                                Component: Component.EditarGrupo
                            },
                            {
                                path: AppRoutingPaths.EDITAR_CURSO,
                                Component: Component.EditarCurso
                            },
                            {
                                path: AppRoutingPaths.EDITAR_MODULO,
                                Component: Component.EditarModulo
                            },
                            {
                                path: AppRoutingPaths.EDITAR_CONTENIDO,
                                Component: Component.EditarContenido
                            },
                            {
                                path: AppRoutingPaths.REPORTES,
                                Component: Component.Reportes
                            },
                            {
                                path: AppRoutingPaths.PERFIL,
                                Component: Component.Perfil
                            },
                            {
                                path: AppRoutingPaths.USUARIOS,
                                Component: Component.Usuarios
                            },
                            {
                                path: AppRoutingPaths.SOLICITUDES,
                                Component: Component.Solicitudes
                            },
                            {
                                path: AppRoutingPaths.TUTORES_EVALUACIONES,
                                Component: Component.TutoresEvaluaciones
                            }
                        ]
                    }
                ]
            },
            {
                path: AppRoutingPaths.NOTFOUND,
                Component: Component.NotFound
            },
            {
                path: AppRoutingPaths.SESSION_EXPIRED,
                Component: Component.SessionExpired
            }
        ],
    }
]);