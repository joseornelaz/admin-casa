import React, { useEffect, useState } from "react";
import {
  Box,
  DialogContent,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import dayjs from "dayjs";

import { Dialog } from "../../../atoms/Dialog/Dialog";
import { useNotification } from "../../../../providers/NotificationProvider";
import { GetMaterias } from "../../../../services/MateriasService";
import { GetTutores } from "../../../../services/TutoresService";
import { GetVigenciaById, PostRegistrarVigencia } from "../../../../services/VigenciasService";
import { tipoGrupoOptions } from "../../../../types/Grupos.interface";
import type { VigenciaPayload } from "../../../../types/Vigencias.interface";

import type {
  RegistroVigenciaFormData,
  StepItem,
  VigenciaDialogProps,
} from "./types";
import { RegistroVigenciaFormSchema } from "./schema";
import { VigenciasStepper } from "./components/VigenciasStepper";
import { ImportExcelBanner } from "./components/ImportExcelBanner";
import { ConfirmarGuardarDialog } from "./components/ConfirmarGuardarDialog";
import { Step1Vigencia } from "./steps/Step1Vigencia";
import { Step2Grupos } from "./steps/Step2Grupos";
import { Step3Tutores } from "./steps/Step3Tutores";
import { Step4Clases } from "./steps/Step4Clases";
import { useAuth } from "../../../../context/AuthContext";

const STEPS: StepItem[] = [
  { id: 1, label: "Vigencia" },
  { id: 2, label: "Grupos" },
  { id: 3, label: "Tutores" },
  { id: 4, label: "Clases" },
];

const getDefaultValues = (): RegistroVigenciaFormData => {
  const today = dayjs().format("YYYY-MM-DD");
  const tomorrow = dayjs().add(1, "day").format("YYYY-MM-DD");
  return {
    idMateria: 0,
    nombreVigencia: "",
    tipoVigencia: 1,
    cantidadGrupos: 1,
    fechaInicio: today,
    fechaFin: tomorrow,
    fechaLimiteCarga: today,
    grupos: [{ nombre: "", tutor: 0 }],
    tutorGlobal: 0,
    modoClases: "ahora",
    clases: [
      {
        nombre: "",
        enlaceTutoria: "",
        fecha: today,
        hora: "18:00",
        descripcion: "",
        grupos: [],
      },
    ],
  };
};

export const RegistroVigenciasDialog: React.FC<VigenciaDialogProps> = ({
  isOpen,
  close,
  idVigencia,
}) => {
  const { showNotification } = useNotification();
  const { planEstudioSelected } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  const { data: materiasData, isLoading: isLoadingMaterias } = GetMaterias({
    enabled: true,
  });

  const materias = materiasData
    ? [{ id_curso: 0, titulo: "Seleccionar" }, ...materiasData]
    : [{ id_curso: 0, titulo: "Seleccionar" }];

  const { data: tutoresData, isLoading: isLoadingTutores } = GetTutores({
    enabled: true,
  });

  const tutores = tutoresData
    ? [{ id: 0, nombre: "Selecciona un tutor" }, ...tutoresData]
    : [{ id: 0, nombre: "Selecciona un tutor" }];

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
    getValues,
    setValue,
    setError,
  } = useForm<RegistroVigenciaFormData>({
    resolver: zodResolver(
      RegistroVigenciaFormSchema(
        materias
          .map((m: { id_curso: number; titulo: string }) => m.id_curso)
          .filter((id: number) => id !== 0),
        tutores
          .map((t: { id: number; nombre: string }) => t.id)
          .filter((id: number) => id !== 0),
        tipoGrupoOptions.map((tg) => tg.id)
      )
    ) as any,
    defaultValues: getDefaultValues(),
    mode: "onTouched",
  });

  const nombreVigencia = useWatch({ control, name: "nombreVigencia" });
  const cantidadGrupos = useWatch({ control, name: "cantidadGrupos" }) || 1;

  // Sync con prop isOpen
  useEffect(() => {
    setOpen(isOpen ?? false);
    if (isOpen) {
      setCurrentStep(1);
    }
  }, [isOpen]);

  // Modo edición si viene idVigencia
  const { data: vigenciaData, isSuccess } = GetVigenciaById(idVigencia ?? 0, {
    enabled: !!idVigencia,
  });

  useEffect(() => {
    if (open && isSuccess && vigenciaData) {
      setIsEditMode(true);
      const defaults = getDefaultValues();
      reset({
        ...defaults,
        idMateria: vigenciaData.idMateria ?? 0,
        nombreVigencia: vigenciaData.nombre ?? "",
        fechaInicio: vigenciaData.fechaInicio || defaults.fechaInicio,
        fechaFin: vigenciaData.fechaFin || defaults.fechaFin,
        fechaLimiteCarga: vigenciaData.fechaProrroga || defaults.fechaLimiteCarga,
        grupos: [
          {
            nombre: vigenciaData.nombre ? `${vigenciaData.nombre} G1` : "",
            tutor: vigenciaData.tutor ?? 0,
          },
        ],
      });
    }
  }, [vigenciaData, isSuccess, reset, open]);

  const handleClose = () => {
    reset(getDefaultValues());
    setIsEditMode(false);
    setOpen(false);
    setCurrentStep(1);
    setShowConfirmModal(false);
    close(false);
  };

  // Paso 1 -> Paso 2: validar vigencia y sincronizar array de grupos
  const handleNextStep1 = async () => {
    const isValid = await trigger([
      "idMateria",
      "nombreVigencia",
      "tipoVigencia",
      "cantidadGrupos",
      "fechaInicio",
      "fechaFin",
      "fechaLimiteCarga",
    ]);

    if (!isValid) return;

    const { nombreVigencia: nombreBase, cantidadGrupos: count, grupos: currentGrupos } =
      getValues();
    const baseName = nombreBase.trim();

    const nextGrupos = Array.from({ length: Math.max(1, count) }, (_, idx) => {
      const existing = currentGrupos[idx];
      return {
        nombre: existing?.nombre?.trim()
          ? existing.nombre
          : `${baseName} G${idx + 1}`,
        tutor: existing?.tutor ?? 0,
      };
    });

    setValue("grupos", nextGrupos);
    setCurrentStep(2);
  };

  // Paso 2 -> Paso 3: validar nombres de grupos
  const handleNextStep2 = async () => {
    const isValid = await trigger("grupos");
    if (isValid) {
      setCurrentStep(3);
    }
  };

  // Paso 3 -> Paso 4: validar que cada grupo tenga tutor y preseleccionar grupos en clases
  const handleNextStep3 = async () => {
    const { grupos, clases, fechaInicio } = getValues();
    let hasTutorError = false;

    grupos.forEach((g, idx) => {
      if (!g.tutor || g.tutor === 0) {
        setError(`grupos.${idx}.tutor`, {
          type: "manual",
          message: "Seleccionar Tutor",
        });
        hasTutorError = true;
      }
    });

    if (hasTutorError) return;

    const groupNames = grupos.map((g) => g.nombre);
    const updatedClases = clases.map((c) => ({
      ...c,
      fecha: c.fecha || fechaInicio || dayjs().format("YYYY-MM-DD"),
      grupos: c.grupos && c.grupos.length > 0 ? c.grupos : groupNames,
    }));
    setValue("clases", updatedClases);
    setCurrentStep(4);
  };

  const handleStepClick = (stepId: number) => {
    if (stepId < currentStep) {
      setCurrentStep(stepId);
    }
  };

  const handleOpenConfirm = async () => {
    const isValid = await trigger();
    if (isValid) {
      setShowConfirmModal(true);
    }
  };

  const createMutation = useMutation({
    mutationFn: PostRegistrarVigencia,
    onSuccess: () => {
      showNotification("Vigencia registrada correctamente", "success");
      reset(getDefaultValues());
      setLoading(false);
      setShowConfirmModal(false);
      setOpen(false);
      close(true);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showNotification(
        err?.response?.data?.message ??
          "Ocurrió un error inesperado al registrar la vigencia",
        "error"
      );
      setLoading(false);
      setShowConfirmModal(false);
    },
  });

  const onSubmit = async () => {
    setLoading(true);
    const data = getValues();
    const firstGroup = data.grupos[0];
    const firstClass = data.modoClases === "ahora" ? data.clases[0] : undefined;

    const payload: VigenciaPayload = {
      idMateria: data.idMateria,
      nombre: firstGroup?.nombre || data.nombreVigencia,
      descripcionGrupo: "",
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      tipoGrupo: data.tipoVigencia.toString(),
      tutor: firstGroup?.tutor || 0,
      tipoVigencia: tipoGrupoOptions.find((t) => t.id === data.tipoVigencia)?.label,
      fechaProrroga: data.fechaLimiteCarga,
      tituloClase: firstClass?.nombre || "",
      linkTutoria: firstClass?.enlaceTutoria || "",
      descripcionClase: firstClass?.descripcion || "",
      gruposSeleccionados: firstClass?.grupos || [],
      idPlanEstudio: planEstudioSelected?.id_plan || 0,
    };
    createMutation.mutate(payload);
  };

  const handleImportExcel = (data: any[]) => {
    console.log("Datos importados desde Excel:", data);
  };

  const subtitleText = `${
    nombreVigencia?.trim() || "Sin nombre"
  } · ${cantidadGrupos} ${cantidadGrupos === 1 ? "grupo" : "grupos"}`;

  return (
    <>
      <Dialog
        isOpen={open}
        onClose={handleClose}
        sxProps={{
          margin: "12px",
          width: "640px",
          maxWidth: "95vw",
          borderRadius: "16px",
          backgroundColor: "#FFFFFF",
        }}
      >
        <DialogContent
          sx={{
            backgroundColor: "#FFFFFF",
            padding: 0,
            maxHeight: "88vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header Superior con Título, Subtítulo y Botón Cerrar */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              px: { xs: 2.5, sm: 3.5 },
              pt: 2.5,
              pb: 1.75,
            }}
          >
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: "#111827",
                  fontSize: "1.12rem",
                  lineHeight: 1.25,
                }}
              >
                {isEditMode ? "Editar vigencia" : "Nueva vigencia"}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "#6B7280",
                  fontSize: "0.82rem",
                  display: "block",
                  mt: 0.25,
                }}
              >
                {subtitleText}
              </Typography>
            </Box>

            <IconButton
              onClick={handleClose}
              size="small"
              aria-label="Cerrar diálogo"
              sx={{
                color: "#6B7280",
                "&:hover": { color: "#111827", backgroundColor: "#F3F4F6" },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Divider sx={{ borderColor: "#F3F4F6" }} />

          {/* Stepper Header Bar */}
          <VigenciasStepper
            currentStep={currentStep}
            steps={STEPS}
            onStepClick={handleStepClick}
          />

          {/* Contenido Scrolleable */}
          <Box
            sx={{
              px: { xs: 2.5, sm: 3.5 },
              py: 2.5,
              overflowY: "auto",
              flex: 1,
            }}
          >
            {currentStep === 1 && (
              <>
                <ImportExcelBanner onDataLoaded={handleImportExcel} />
                <Step1Vigencia
                  control={control}
                  errors={errors}
                  materias={materias}
                  isLoadingMaterias={isLoadingMaterias}
                  onNext={handleNextStep1}
                  onCancel={handleClose}
                />
              </>
            )}

            {currentStep === 2 && (
              <Step2Grupos
                control={control}
                errors={errors}
                onNext={handleNextStep2}
                onBack={() => setCurrentStep(1)}
                onCancel={handleClose}
              />
            )}

            {currentStep === 3 && (
              <Step3Tutores
                control={control}
                errors={errors}
                setValue={setValue}
                tutores={tutores}
                isLoadingTutores={isLoadingTutores}
                onNext={handleNextStep3}
                onBack={() => setCurrentStep(2)}
                onCancel={handleClose}
              />
            )}

            {currentStep === 4 && (
              <Step4Clases
                control={control}
                setValue={setValue}
                loading={loading}
                onSubmit={handleSubmit(handleOpenConfirm)}
                onCancel={handleClose}
                onBack={() => setCurrentStep(3)}
              />
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación de Guardado */}
      <ConfirmarGuardarDialog
        open={showConfirmModal}
        loading={loading}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={onSubmit}
      />
    </>
  );
};

export default RegistroVigenciasDialog;
