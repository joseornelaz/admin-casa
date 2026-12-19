import { z } from "zod";

export const GrupoItemSchema = z.object({
  nombre: z.string().trim().min(1, { message: "El nombre del grupo es requerido" }),
  tutor: z.number(),
});

export const ClaseItemSchema = z.object({
  nombre: z.string(),
  enlaceTutoria: z.string().optional().default(""),
  fecha: z.string().optional().default(""),
  hora: z.string().optional().default("18:00"),
  descripcion: z.string().optional().default(""),
  grupos: z.array(z.string()).default([]),
});

export const RegistroVigenciaFormSchema = (
  materiasValidas: number[],
  tutoresValidos: number[],
  tiposVigenciaValidos: number[]
) =>
  z.object({
    // Paso 1: Vigencia
    idMateria: z
      .number({ message: "Seleccionar Materia" })
      .min(1, { message: "Seleccionar Materia" })
      .refine((id) => (materiasValidas.length > 0 ? materiasValidas.includes(id) : id > 0), {
        message: "Seleccionar Materia",
      }),
    nombreVigencia: z
      .string()
      .trim()
      .min(1, { message: "El nombre de la vigencia es requerido" }),
    tipoVigencia: z
      .number({ message: "Seleccionar Tipo de Vigencia" })
      .refine(
        (id) => (tiposVigenciaValidos.length > 0 ? tiposVigenciaValidos.includes(id) : id > 0),
        { message: "Seleccionar Tipo de Vigencia" }
      ),
    cantidadGrupos: z
      .number({ message: "Ingresa la cantidad de grupos" })
      .min(1, { message: "Debe haber al menos 1 grupo" }),
    fechaInicio: z
      .string()
      .trim()
      .min(1, { message: "La fecha de inicio es requerida" }),
    fechaFin: z
      .string()
      .trim()
      .min(1, { message: "La fecha de fin es requerida" }),
    fechaLimiteCarga: z
      .string()
      .trim()
      .min(1, { message: "La fecha límite de carga es requerida" }),

    // Paso 2 y 3: Grupos y Tutores
    grupos: z.array(
      GrupoItemSchema.refine(
        (g) =>
          g.tutor === 0 ||
          (tutoresValidos.length > 0 ? tutoresValidos.includes(g.tutor) : g.tutor > 0),
        { message: "Seleccionar Tutor", path: ["tutor"] }
      )
    ),
    tutorGlobal: z.number().optional(),

    // Paso 4: Clases
    modoClases: z.enum(["despues", "ahora"]),
    clases: z.array(ClaseItemSchema),

    // Campos opcionales de Step3Clases
    planEstudio: z.string().optional(),
    servicio: z.string().optional(),
    tituloClase: z.string().optional(),
    linkAdmin: z.string().optional(),
    linkTutoria: z.string().optional(),
    descripcionClase: z.string().optional(),
    tipoClase: z.string().optional(),
    materiaClase: z.string().optional(),
    gruposSeleccionados: z.array(z.string()).optional(),
  });

export type RegistroVigenciaFormData = z.infer<ReturnType<typeof RegistroVigenciaFormSchema>>;
