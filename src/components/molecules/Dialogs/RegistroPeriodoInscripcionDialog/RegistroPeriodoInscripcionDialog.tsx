import React, { useEffect, useMemo } from "react";
import {
    Box,
    DialogContent,
    Divider,
    IconButton,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CloseIcon from "@mui/icons-material/Close";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import Button from "../../../atoms/Button/Button";
import { Dialog } from "../../../atoms/Dialog/Dialog";
import { ImportarPeriodosExcelDialog } from "../ImportarPeriodosExcelDialog/ImportarPeriodosExcelDialog";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import {
    PeriodoInscripcionFormSchema,
    type PeriodoInscripcionFormData,
} from "../../../../schemas/periodoInscripcionSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNotification } from "../../../../providers/NotificationProvider";
import { PostRegistrarPeriodo } from "../../../../services/PeriodoInscripcionService";
import type {
    PeriodoInscripcion,
    PeriodoInscripcionPayload,
} from "../../../../types/PeriodoInscripcion.interface";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/es";

dayjs.locale("es");

type DialogProps = {
    isOpen?: boolean;
    close: (isConfirmacion: boolean) => void;
    periodoToEdit?: PeriodoInscripcion | null;
};

const fieldSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "10px",
        backgroundColor: "#FFFFFF",
        fontSize: "14px",
        "& fieldset": { borderColor: "#D1D5DB" },
        "&:hover fieldset": { borderColor: "#9CA3AF" },
    },
    "& .MuiInputBase-input": {
        py: "10px",
        px: "14px",
    },
};

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <Typography sx={{ fontSize: "12.5px", fontWeight: 500, color: "#4B5563", mb: 0.5 }}>
        {children}
    </Typography>
);

export const RegistroPeriodoInscripcionDialog: React.FC<DialogProps> = ({
    isOpen,
    close,
    periodoToEdit,
}) => {
    const isEditMode = Boolean(periodoToEdit);
    const { showNotification } = useNotification();
    const [_open, setOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [isImportExcelOpen, setIsImportExcelOpen] = React.useState(false);

    // Campos visuales complementarios
    const [organizacion, setOrganizacion] = React.useState("Coppel");
    const [programa, setPrograma] = React.useState("IDS Coppel");
    const [ruta, setRuta] = React.useState("IDS Coppel 2022");
    const [generacion, setGeneracion] = React.useState("2026");
    const [tipo, setTipo] = React.useState("Normal");
    const [fechaBienvenida, setFechaBienvenida] = React.useState<Dayjs | null>(null);
    const [fechaLimiteTC, setFechaLimiteTC] = React.useState<Dayjs | null>(null);

    useEffect(() => {
        setOpen(isOpen ?? false);
    }, [isOpen]);

    const estatus = [
        { id: 0, nombre: "Seleccionar" },
        { id: 1, nombre: "Abierto" },
        { id: 2, nombre: "Próximo" },
        { id: 3, nombre: "Cerrado" },
    ];

    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
    } = useForm<PeriodoInscripcionFormData>({
        resolver: zodResolver(
            PeriodoInscripcionFormSchema(estatus.map((m) => m.id))
        ),
        defaultValues: {
            nombrePeriodo: "",
            fechaInicioInscripcion: "",
            fechaFinInscripcion: "",
            fechaInicioPlataforma: "",
            estatusPeriodo: 2,
        },
    });

    const inicioInscripcion = watch("fechaInicioInscripcion");
    const finInscripcion = watch("fechaFinInscripcion");

    useEffect(() => {
        if (periodoToEdit) {
            const data = periodoToEdit as any;
            reset({
                nombrePeriodo: periodoToEdit.nombrePeriodo ?? "",
                fechaInicioInscripcion: periodoToEdit.inicioInscripcion
                    ? dayjs(periodoToEdit.inicioInscripcion).format("YYYY-MM-DD")
                    : "",
                fechaFinInscripcion: periodoToEdit.finInscripcion
                    ? dayjs(periodoToEdit.finInscripcion).format("YYYY-MM-DD")
                    : "",
                fechaInicioPlataforma: periodoToEdit.inicioPlataforma
                    ? dayjs(periodoToEdit.inicioPlataforma).format("YYYY-MM-DD")
                    : "",
                estatusPeriodo: periodoToEdit.idEstatusPeriodo ?? 1,
            });
            setOrganizacion(data.organizacion ?? "Coppel");
            setPrograma(data.programa ?? "IDS Coppel");
            setRuta(data.plan ?? "IDS Coppel 2022");
            setGeneracion(data.generacion ? String(data.generacion).replace(/\D/g, "") || "2025" : "2025");
            setTipo(data.tipoPeriodo ?? "Normal");
            setFechaBienvenida(data.fechaBienvenida ? dayjs(data.fechaBienvenida) : null);
            setFechaLimiteTC(data.fechaLimiteTC ? dayjs(data.fechaLimiteTC) : null);
        }
    }, [periodoToEdit, reset]);

    const startDay = useMemo(() => (inicioInscripcion ? dayjs(inicioInscripcion) : null), [inicioInscripcion]);
    const endDay = useMemo(() => (finInscripcion ? dayjs(finInscripcion) : null), [finInscripcion]);

    const previewMonth = useMemo(() => startDay || dayjs(), [startDay]);
    const durationDays = useMemo(() => {
        if (startDay && endDay && endDay.isAfter(startDay.subtract(1, "day"))) {
            return endDay.diff(startDay, "day") + 1;
        }
        return null;
    }, [startDay, endDay]);

    const calendarDays = useMemo(() => {
        const startOfMonth = previewMonth.startOf("month");
        const daysInMonth = previewMonth.daysInMonth();
        const leadingEmpty = startOfMonth.day(); // 0 = Domingo
        const cells: (number | null)[] = Array(leadingEmpty).fill(null);
        for (let d = 1; d <= daysInMonth; d++) {
            cells.push(d);
        }
        return cells;
    }, [previewMonth]);

    const handleClose = () => {
        reset();
        setOpen(false);
        close(false);
    };

    const createMutation = useMutation({
        mutationFn: PostRegistrarPeriodo,
        onSuccess: () => {
            showNotification("Periodo de inscripción registrado correctamente", "success");
            reset();
            setLoading(false);
            setOpen(false);
            close(true);
        },
        onError: (error: any) => {
            showNotification(error?.response?.data?.message ?? "Ocurrió un error inesperado", "error");
            setLoading(false);
        },
    });

    const onSubmit = async (data: PeriodoInscripcionFormData) => {
        setLoading(true);
        const estatusDescripcion =
            estatus.find((item) => item.id === Number(data.estatusPeriodo))?.nombre ?? "";

        const payload: PeriodoInscripcionPayload = {
            nombrePeriodo: data.nombrePeriodo || `${programa} ${generacion}`,
            inicioInscripcion: data.fechaInicioInscripcion,
            finInscripcion: data.fechaFinInscripcion,
            inicioPlataforma: data.fechaInicioPlataforma,
            idEstatusPeriodo: Number(data.estatusPeriodo),
            estatusPeriodo: estatusDescripcion,
        };

        createMutation.mutate(payload);
    };

    return (
        <>
        <Dialog
            isOpen={isOpen ?? false}
            sxProps={{
                margin: "16px",
                width: "100%",
                maxWidth: "880px",
                borderRadius: "16px",
                backgroundColor: "#FFF",
                overflow: "hidden",
            }}
        >
            <DialogContent sx={{ p: 0 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                    <Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "270px 1fr" },
                            minHeight: "560px",
                        }}
                    >
                        {/* Panel Izquierdo: Vista previa */}
                        <Box
                            sx={{
                                backgroundColor: "background.default",
                                borderRight: { md: "1px solid #E5E7EB" },
                                borderBottom: { xs: "1px solid #E5E7EB", md: "none" },
                                p: 3,
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    letterSpacing: "0.06em",
                                    color: "#6B7280",
                                }}
                            >
                                VISTA PREVIA
                            </Typography>

                            {/* Mini Calendario */}
                            <Box>
                                <Typography
                                    sx={{
                                        fontSize: "14px",
                                        fontWeight: 600,
                                        color: "#111827",
                                        textAlign: "center",
                                        textTransform: "capitalize",
                                        mb: 1.5,
                                    }}
                                >
                                    {previewMonth.format("MMMM YYYY")}
                                </Typography>

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(7, 1fr)",
                                        gap: 0.5,
                                        textAlign: "center",
                                        mb: 0.75,
                                    }}
                                >
                                    {["D", "L", "M", "M", "J", "V", "S"].map((day, idx) => (
                                        <Typography key={idx} sx={{ fontSize: "11px", color: "#6B7280", fontWeight: 500 }}>
                                            {day}
                                        </Typography>
                                    ))}
                                </Box>

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(7, 1fr)",
                                        gap: 0.5,
                                        textAlign: "center",
                                    }}
                                >
                                    {calendarDays.map((day, idx) => {
                                        if (!day) return <Box key={idx} />;
                                        const current = previewMonth.date(day);
                                        const isStart = startDay ? current.isSame(startDay, "day") : false;
                                        const isEnd = endDay ? current.isSame(endDay, "day") : false;
                                        const isInRange =
                                            startDay &&
                                            endDay &&
                                            current.isAfter(startDay, "day") &&
                                            current.isBefore(endDay, "day");

                                        return (
                                            <Box
                                                key={idx}
                                                sx={{
                                                    py: 0.5,
                                                    borderRadius: "6px",
                                                    fontSize: "12px",
                                                    fontWeight: isStart || isEnd ? 600 : 400,
                                                    backgroundColor:
                                                        isStart || isEnd
                                                            ? "#2563EB"
                                                            : isInRange
                                                            ? "#EFF6FF"
                                                            : "transparent",
                                                    color:
                                                        isStart || isEnd
                                                            ? "#FFFFFF"
                                                            : isInRange
                                                            ? "#2563EB"
                                                            : "#374151",
                                                }}
                                            >
                                                {day}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>

                            <Divider sx={{ borderColor: "#E5E7EB" }} />

                            {/* Resumen */}
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                                {[
                                    { label: "Duración", value: durationDays ? `${durationDays} días` : "—", bold: true },
                                    { label: "Inicia", value: startDay ? startDay.format("D MMM YYYY") : "—" },
                                    { label: "Termina", value: endDay ? endDay.format("D MMM YYYY") : "—" },
                                    { label: "Bienvenida", value: fechaBienvenida ? fechaBienvenida.format("D MMM YYYY") : "—" },
                                ].map((row) => (
                                    <Box key={row.label} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>{row.label}</Typography>
                                        <Typography
                                            sx={{
                                                fontSize: "12px",
                                                color: "#111827",
                                                fontWeight: row.bold ? 600 : 400,
                                            }}
                                        >
                                            {row.value}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            {/* Leyenda */}
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, mt: "auto" }}>
                                {[
                                    { label: "Inscripción", color: "#2563EB" },
                                    { label: "Sesión de bienvenida", color: "#059669" },
                                    { label: "Límite T&C", color: "#C25E00" },
                                ].map((item) => (
                                    <Box key={item.label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box
                                            sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: "2px",
                                                backgroundColor: item.color,
                                            }}
                                        />
                                        <Typography sx={{ fontSize: "11.5px", color: "#4B5563" }}>
                                            {item.label}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>

                        {/* Panel Derecho: Formulario */}
                        <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
                            {/* Header */}
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CalendarTodayOutlinedIcon sx={{ fontSize: 18, color: "#2563EB" }} />
                                    <Typography sx={{ fontSize: "17px", fontWeight: 600, color: "#111827" }}>
                                        {isEditMode ? "Editar periodo" : "Nuevo periodo"}
                                    </Typography>
                                </Box>
                                <IconButton size="small" onClick={handleClose} aria-label="Cerrar">
                                    <CloseIcon sx={{ fontSize: 18, color: "#6B7280" }} />
                                </IconButton>
                            </Box>

                            {/* Fila 1: Organización y Programa */}
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                                <Box>
                                    <FieldLabel>Organización</FieldLabel>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={organizacion}
                                        onChange={(e) => setOrganizacion(e.target.value)}
                                        sx={fieldSx}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Programa</FieldLabel>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={programa}
                                        onChange={(e) => setPrograma(e.target.value)}
                                        sx={fieldSx}
                                    />
                                </Box>
                            </Box>

                            {/* Fila 2: Ruta, Generación, Tipo */}
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1.4fr 1fr 1fr" }, gap: 1.5 }}>
                                <Box>
                                    <FieldLabel>Ruta de formación</FieldLabel>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={ruta}
                                        onChange={(e) => setRuta(e.target.value)}
                                        sx={fieldSx}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Generación (año)</FieldLabel>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={generacion}
                                        onChange={(e) => setGeneracion(e.target.value)}
                                        sx={fieldSx}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Tipo</FieldLabel>
                                    <Select
                                        fullWidth
                                        size="small"
                                        value={tipo}
                                        onChange={(e) => setTipo(e.target.value)}
                                        sx={{ borderRadius: "10px", fontSize: "14px" }}
                                    >
                                        <MenuItem value="Normal">Normal</MenuItem>
                                        <MenuItem value="Prueba">Prueba</MenuItem>
                                    </Select>
                                </Box>
                            </Box>

                            {/* Fila 3: Inicio y Fin de inscripción */}
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                                <Box>
                                    <FieldLabel>Inicio de inscripción *</FieldLabel>
                                    <Controller
                                        name="fechaInicioInscripcion"
                                        control={control}
                                        render={({ field }) => (
                                            <DatePicker
                                                value={field.value ? dayjs(field.value) : null}
                                                onChange={(val) => field.onChange(val ? dayjs(val).format("YYYY-MM-DD") : "")}
                                                format="DD/MM/YYYY"
                                                slotProps={{
                                                    textField: {
                                                        fullWidth: true,
                                                        size: "small",
                                                        error: !!errors.fechaInicioInscripcion,
                                                        helperText: errors.fechaInicioInscripcion?.message,
                                                        sx: fieldSx,
                                                    },
                                                }}
                                            />
                                        )}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Fin de inscripción *</FieldLabel>
                                    <Controller
                                        name="fechaFinInscripcion"
                                        control={control}
                                        render={({ field }) => (
                                            <DatePicker
                                                value={field.value ? dayjs(field.value) : null}
                                                onChange={(val) => field.onChange(val ? dayjs(val).format("YYYY-MM-DD") : "")}
                                                format="DD/MM/YYYY"
                                                slotProps={{
                                                    textField: {
                                                        fullWidth: true,
                                                        size: "small",
                                                        error: !!errors.fechaFinInscripcion,
                                                        helperText: errors.fechaFinInscripcion?.message,
                                                        sx: fieldSx,
                                                    },
                                                }}
                                            />
                                        )}
                                    />
                                </Box>
                            </Box>

                            {/* Fila 4: Inicio en plataforma y Estatus */}
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                                <Box>
                                    <FieldLabel>Inicio en plataforma *</FieldLabel>
                                    <Controller
                                        name="fechaInicioPlataforma"
                                        control={control}
                                        render={({ field }) => (
                                            <DatePicker
                                                value={field.value ? dayjs(field.value) : null}
                                                onChange={(val) => field.onChange(val ? dayjs(val).format("YYYY-MM-DD") : "")}
                                                format="DD/MM/YYYY"
                                                slotProps={{
                                                    textField: {
                                                        fullWidth: true,
                                                        size: "small",
                                                        error: !!errors.fechaInicioPlataforma,
                                                        helperText: errors.fechaInicioPlataforma?.message,
                                                        sx: fieldSx,
                                                    },
                                                }}
                                            />
                                        )}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Estatus del periodo</FieldLabel>
                                    <Controller
                                        name="estatusPeriodo"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                {...field}
                                                fullWidth
                                                size="small"
                                                error={!!errors.estatusPeriodo}
                                                sx={{ borderRadius: "10px", fontSize: "14px" }}
                                            >
                                                {estatus.map((item) => (
                                                    <MenuItem key={item.id} value={item.id}>
                                                        {item.nombre}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        )}
                                    />
                                </Box>
                            </Box>

                            {/* Fila 5: Sesión de bienvenida y Límite T&C */}
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                                <Box>
                                    <FieldLabel>Fecha de sesión de bienvenida *</FieldLabel>
                                    <DatePicker
                                        value={fechaBienvenida}
                                        onChange={(val) => setFechaBienvenida(val ? dayjs(val) : null)}
                                        format="DD/MM/YYYY"
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                size: "small",
                                                sx: fieldSx,
                                            },
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <FieldLabel>Límite aceptación de términos y condiciones *</FieldLabel>
                                    <DatePicker
                                        value={fechaLimiteTC}
                                        onChange={(val) => setFechaLimiteTC(val ? dayjs(val) : null)}
                                        format="DD/MM/YYYY"
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                size: "small",
                                                sx: fieldSx,
                                            },
                                        }}
                                    />
                                </Box>
                            </Box>

                            {!isEditMode && (
                                <>
                                    {/* Separador "o" */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, my: 0.5 }}>
                                        <Divider sx={{ flex: 1, borderColor: "#E5E7EB" }} />
                                        <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>o</Typography>
                                        <Divider sx={{ flex: 1, borderColor: "#E5E7EB" }} />
                                    </Box>

                                    {/* Importar desde Excel */}
                                    <Box
                                        component="button"
                                        type="button"
                                        onClick={() => setIsImportExcelOpen(true)}
                                        sx={{
                                            width: "100%",
                                            py: 1.25,
                                            px: 2,
                                            borderRadius: "10px",
                                            border: "1px dashed #D1D5DB",
                                            backgroundColor: "#FFFFFF",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: 1,
                                            cursor: "pointer",
                                            color: "#374151",
                                            fontSize: "13px",
                                            fontWeight: 500,
                                            "&:hover": { backgroundColor: "background.default", borderColor: "#9CA3AF" },
                                        }}
                                    >
                                        <TableChartOutlinedIcon sx={{ fontSize: 17, color: "#059669" }} />
                                        Importar periodos desde Excel
                                    </Box>
                                </>
                            )}

                            <Divider sx={{ borderColor: "#F3F4F6", mt: 0.5 }} />

                            {/* Footer */}
                            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
                                <Button
                                    variant="outlined"
                                    onClick={handleClose}
                                    iconPosition="start"
                                    icon={<CloseIcon sx={{ fontSize: 16 }} />}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    sxProps={{
                                        backgroundColor: "#111827",
                                        color: "#FFFFFF",
                                        "&:hover": { backgroundColor: "#1F2937" },
                                    }}
                                >
                                    {loading
                                        ? "Guardando..."
                                        : isEditMode
                                        ? "Guardar cambios"
                                        : "Guardar periodo"}
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </LocalizationProvider>
            </DialogContent>
        </Dialog>
        <ImportarPeriodosExcelDialog
            isOpen={isImportExcelOpen}
            onClose={() => setIsImportExcelOpen(false)}
        />
        </>
    );
};
