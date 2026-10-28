import { GetCursos } from "./CursosService";


export const GetMaterias = (options?: { enabled?: boolean }) => {
    return GetCursos(options);
}