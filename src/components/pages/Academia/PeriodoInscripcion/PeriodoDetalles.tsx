import React, { useMemo, useState } from "react";
import {
    Avatar,
    Box,
    Checkbox,
    Divider,
    IconButton,
    InputAdornment,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DateRangeOutlinedIcon from "@mui/icons-material/DateRangeOutlined";
import DesktopWindowsOutlinedIcon from "@mui/icons-material/DesktopWindowsOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import RouteOutlinedIcon from "@mui/icons-material/RouteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import Button from "../../../atoms/Button/Button";
import { BoxContainer } from "../../../atoms/BoxContainer/BoxContainer";
import { DetailPageHeader } from "../../../molecules/DetailPageHeader/DetailPageHeader";
import type { PeriodoInscripcion } from "../../../../types/PeriodoInscripcion.interface";
import { formatFriendlyDate } from "../../../../utils/Helpers";
import { CredencialesAccesoDialog } from "./CredencialesAccesoDialog";
import { EnviarBienvenidaDialog } from "./EnviarBienvenidaDialog";
import { EditarDatosContactoDialog } from "./EditarDatosContactoDialog";
import { ConvertirAltaUnicaDialog } from "./ConvertirAltaUnicaDialog";

type PeriodoDetallesProps = {
    idPeriodo: number;
    periodo?: PeriodoInscripcion | null;
    goBack: () => void;
    onEdit?: (periodo: PeriodoInscripcion) => void;
};

type AlumnoRow = {
    id: number;
    nombre: string;
    matricula: string;
    correo: string;
    telefono: string;
    estado: "Bienvenida pendiente" | "Bienvenida entregada" | "Error de envío" | "Pendiente";
};

const MOCK_CONFIRMADAS: AlumnoRow[] = [
    { id: 1, nombre: "Carlos Eduardo Rodríguez Valdez", matricula: "A251000", correo: "carlos.rodriguez0@coppel.com", telefono: "667 131 1017", estado: "Bienvenida pendiente" },
    { id: 2, nombre: "Paola Gómez Zazueta", matricula: "A251037", correo: "paola.gomez@coppel.com", telefono: "667 184 1114", estado: "Bienvenida entregada" },
    { id: 3, nombre: "Ricardo López Félix", matricula: "A251074", correo: "ricardo.lopez@coppel.com", telefono: "667 237 1211", estado: "Error de envío" },
    { id: 4, nombre: "Mariana Flores Beltrán", matricula: "A251111", correo: "mariana.flores3@coppel.com", telefono: "667 290 1308", estado: "Bienvenida entregada" },
    { id: 5, nombre: "Iván Hernández Ruiz", matricula: "A251148", correo: "ivan.hernandez@coppel.com", telefono: "667 343 1405", estado: "Bienvenida pendiente" },
    { id: 6, nombre: "María Fernanda Ramírez Castro", matricula: "A251185", correo: "maria.ramirez@coppel.com", telefono: "667 396 1502", estado: "Bienvenida entregada" },
];

const MOCK_SOLICITUDES: AlumnoRow[] = [
    { id: 101, nombre: "Carlos Eduardo Rodríguez Valdez", matricula: "S251000", correo: "carlos.rodriguez0@gmail.com", telefono: "667 131 1017", estado: "Pendiente" },
    { id: 102, nombre: "Paola Gómez Zazueta", matricula: "S251037", correo: "paola.gomez@gmail.com", telefono: "667 184 1114", estado: "Pendiente" },
    { id: 103, nombre: "Ricardo López Félix", matricula: "S251074", correo: "ricardo.lopez@gmail.com", telefono: "667 237 1211", estado: "Pendiente" },
    { id: 104, nombre: "Mariana Flores Beltrán", matricula: "S251111", correo: "mariana.flores3@gmail.com", telefono: "667 290 1308", estado: "Pendiente" },
    { id: 105, nombre: "Iván Hernández Ruiz", matricula: "S251148", correo: "ivan.hernandez@gmail.com", telefono: "667 343 1405", estado: "Pendiente" },
    { id: 106, nombre: "María Fernanda Ramírez Castro", matricula: "S251185", correo: "maria.ramirez@gmail.com", telefono: "667 396 1502", estado: "Pendiente" },
];

const getInitials = (name: string) =>
    name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase();

const getEstadoBadge = (estado: AlumnoRow["estado"]) => {
    switch (estado) {
        case "Bienvenida entregada":
            return { bg: "#ECFDF5", border: "#A7F3D0", color: "#059669" };
        case "Bienvenida pendiente":
            return { bg: "#FFF7ED", border: "#FED7AA", color: "#C25E00" };
        case "Error de envío":
            return { bg: "#FEF2F2", border: "#FECACA", color: "#DC2626" };
        default:
            return { bg: "#F3F4F6", border: "#E5E7EB", color: "#4B5563" };
    }
};

export const PeriodoDetalles: React.FC<PeriodoDetallesProps> = ({
    idPeriodo,
    periodo,
    goBack,
    onEdit,
}) => {
    const [activeTab, setActiveTab] = useState<0 | 1>(0);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [credencialesAlumno, setCredencialesAlumno] = useState<AlumnoRow | null>(null);
    const [bienvenidaAlumnos, setBienvenidaAlumnos] = useState<AlumnoRow[]>([]);
    const [bienvenidaSubtitle, setBienvenidaSubtitle] = useState<string | undefined>(undefined);
    const [contactoAlumno, setContactoAlumno] = useState<AlumnoRow | null>(null);
    const [altaUnicaAlumnos, setAltaUnicaAlumnos] = useState<AlumnoRow[]>([]);

    const data = (periodo as any) || {};
    const formattedId = `PERIODO-${String(periodo?.id ?? idPeriodo).padStart(4, "0")}`;

    const rows = useMemo(() => {
        const source = activeTab === 0 ? MOCK_CONFIRMADAS : MOCK_SOLICITUDES;
        if (!search.trim()) return source;
        const q = search.toLowerCase();
        return source.filter(
            (r) =>
                r.nombre.toLowerCase().includes(q) ||
                r.correo.toLowerCase().includes(q) ||
                r.matricula.toLowerCase().includes(q)
        );
    }, [activeTab, search]);

    const toggleSelectAll = (checked: boolean) => {
        setSelectedIds(checked ? rows.map((r) => r.id) : []);
    };

    const toggleRow = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Header y Breadcrumb */}
            <DetailPageHeader
                title="Detalles del periodo de inscripción"
                subtitle="Consulta y edita las fechas del periodo y gestiona las inscripciones y solicitudes."
                breadcrumbs={["Inicio", "Académico", "Periodos de inscripción", formattedId]}
                onBack={goBack}
            />

            {/* Tarjeta de resumen del periodo */}
            <BoxContainer
                sxProps={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E5E7EB",
                    borderRadius: "12px",
                    p: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                }}
            >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 2 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                            <Box
                                sx={{
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: "6px",
                                    backgroundColor: "#FFF7ED",
                                    border: "1px solid #FED7AA",
                                    color: "#C25E00",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                }}
                            >
                                {formattedId}
                            </Box>
                            <Box
                                sx={{
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: "6px",
                                    backgroundColor: "background.default",
                                    border: "1px solid #D1D5DB",
                                    color: "#374151",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                }}
                            >
                                {(data.tipoPeriodo || "NORMAL").toUpperCase()}
                            </Box>
                            <Box
                                sx={{
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: "6px",
                                    backgroundColor: "#ECFDF5",
                                    border: "1px solid #A7F3D0",
                                    color: "#059669",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                }}
                            >
                                {(periodo?.estatusPeriodo || "ACTIVA").toUpperCase()}
                            </Box>
                        </Box>

                        <Box>
                            <Typography sx={{ fontSize: "16px", fontWeight: 600, color: "#111827" }}>
                                {periodo?.nombrePeriodo || "Periodo 9 Jun - 8 Jul 2026"}
                            </Typography>
                            <Typography sx={{ fontSize: "12.5px", color: "#6B7280" }}>
                                <Box component="span" sx={{ color: "#C25E00", fontWeight: 600 }}>
                                    {data.organizacion || "Coppel"}
                                </Box>
                                {` · ${data.programa || "IDS Coppel"} · ${data.plan || "IDS Coppel 2022"}`}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                            variant="outlined"
                            onClick={() => periodo && onEdit?.(periodo)}
                            iconPosition="start"
                            icon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
                        >
                            Editar
                        </Button>
                        <Button
                            variant="outlined"
                            iconPosition="start"
                            icon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
                            onClick={()=>{}}
                        >
                            Descargar reporte
                        </Button>
                    </Box>
                </Box>

                {/* Grid de metadatos */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)", lg: "repeat(8, 1fr)" },
                        gap: 2,
                    }}
                >
                    {[
                        { label: "Organización", value: data.organizacion || "Coppel", icon: <BusinessOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Programa", value: data.programa || "IDS Coppel", icon: <MenuBookOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Ruta de formación", value: data.plan || "IDS Coppel 2022", icon: <RouteOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Generación", value: data.generacion || "2025", icon: <GroupsOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Tipo de periodo", value: data.tipoPeriodo || "Normal", icon: <LocalOfferOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Estatus del periodo", value: periodo?.estatusPeriodo || "Activa", icon: <CheckCircleOutlineIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        {
                            label: "Inicio de inscripción",
                            value: periodo?.inicioInscripcion ? formatFriendlyDate(periodo.inicioInscripcion) : "9 jun 2026",
                            icon: <CalendarTodayOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} />,
                        },
                        {
                            label: "Fin de inscripción",
                            value: periodo?.finInscripcion ? formatFriendlyDate(periodo.finInscripcion) : "8 jul 2026",
                            icon: <EventOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} />,
                        },
                        {
                            label: "Inicio en plataforma",
                            value: periodo?.inicioPlataforma ? formatFriendlyDate(periodo.inicioPlataforma) : "9 jul 2026",
                            icon: <DateRangeOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} />,
                        },
                        { label: "Sesión de bienvenida", value: "10 jul 2026, 18:00 h", icon: <DesktopWindowsOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                        { label: "Límite aceptación de T&C", value: "16 jul 2026", icon: <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} /> },
                    ].map((meta) => (
                        <Box key={meta.label}>
                            <Typography sx={{ fontSize: "11px", color: "#6B7280", mb: 0.25 }}>
                                {meta.label}
                            </Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                {meta.icon}
                                <Typography sx={{ fontSize: "12.5px", fontWeight: 500, color: "#111827" }}>
                                    {meta.value}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>

                <Divider sx={{ borderColor: "#F3F4F6" }} />

                <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap", color: "#6B7280" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <PersonOutlineOutlinedIcon sx={{ fontSize: 15 }} />
                        <Typography sx={{ fontSize: "12px" }}>
                            Creado por <strong style={{ color: "#111827" }}>{data.creadoPor ?? "Laura Méndez"}</strong> ·{" "}
                            {periodo?.fechaCreacion ? formatFriendlyDate(periodo.fechaCreacion) : "3 jun 2026"}
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <EditOutlinedIcon sx={{ fontSize: 15 }} />
                        <Typography sx={{ fontSize: "12px" }}>
                            Última edición por <strong style={{ color: "#111827" }}>{data.ultimaEdicionPor ?? "Óscar Félix"}</strong> ·{" "}
                            26 jun 2026
                        </Typography>
                    </Box>
                </Box>
            </BoxContainer>

            {/* 4 KPIs */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                    gap: "12px",
                }}
            >
                {[
                    { label: "SOLICITUDES RECIBIDAS", value: data.solicitudes ?? 9 },
                    { label: "INSCRIPCIONES CONFIRMADAS", value: data.confirmadas ?? 14 },
                    { label: "BIENVENIDA PENDIENTE", value: 4 },
                    { label: "CORREOS CON PROBLEMA", value: 2 },
                ].map((kpi) => (
                    <BoxContainer
                        key={kpi.label}
                        sxProps={{
                            backgroundColor: "#FFFFFF",
                            border: "1px solid #E5E7EB",
                            borderRadius: "12px",
                            p: "16px",
                        }}
                    >
                        <Typography sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280", letterSpacing: "0.04em" }}>
                            {kpi.label}
                        </Typography>
                        <Typography sx={{ fontSize: "24px", fontWeight: 700, color: "#111827", mt: 0.5 }}>
                            {kpi.value}
                        </Typography>
                    </BoxContainer>
                ))}
            </Box>

            {/* Tabla con Tabs */}
            <BoxContainer
                sxProps={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E5E7EB",
                    borderRadius: "12px",
                    p: 0,
                    overflow: "hidden",
                }}
            >
                {/* Barra superior de Tabs y acciones */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                        px: 2.5,
                        py: 1.5,
                        borderBottom: "1px solid #E5E7EB",
                    }}
                >
                    <Box sx={{ display: "flex", gap: 0.5, backgroundColor: "#F3F4F6", p: 0.5, borderRadius: "10px" }}>
                        {[
                            { label: "Inscripciones confirmadas (14)", idx: 0 as const },
                            { label: "Solicitudes recibidas (9)", idx: 1 as const },
                        ].map((tab) => {
                            const active = activeTab === tab.idx;
                            return (
                                <Box
                                    key={tab.idx}
                                    component="button"
                                    type="button"
                                    onClick={() => {
                                        setActiveTab(tab.idx);
                                        setSelectedIds([]);
                                    }}
                                    sx={{
                                        px: 1.75,
                                        py: 0.75,
                                        borderRadius: "8px",
                                        border: "none",
                                        cursor: "pointer",
                                        fontSize: "13px",
                                        fontWeight: active ? 600 : 500,
                                        backgroundColor: active ? "#FFFFFF" : "transparent",
                                        color: active ? "#111827" : "#6B7280",
                                        boxShadow: active ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                                    }}
                                >
                                    {tab.label}
                                </Box>
                            );
                        })}
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                        <TextField
                            size="small"
                            placeholder="Buscar nombre, correo o m..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ fontSize: 17, color: "#9CA3AF" }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                width: "220px",
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "8px",
                                    fontSize: "13px",
                                },
                            }}
                        />
                        {selectedIds.length > 0 ? (
                            <>
                                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                                    {selectedIds.length} {selectedIds.length === 1 ? "seleccionado" : "seleccionados"}
                                </Typography>
                                <Button
                                    iconPosition="start"
                                    icon={
                                        activeTab === 0 ? (
                                            <MailOutlineIcon sx={{ fontSize: 17 }} />
                                        ) : (
                                            <PersonAddAlt1OutlinedIcon sx={{ fontSize: 17 }} />
                                        )
                                    }
                                    sxProps={{
                                        backgroundColor: "#111827",
                                        color: "#FFFFFF",
                                        "&:hover": { backgroundColor: "#1F2937" },
                                        height: "40px",
                                    }}
                                    onClick={() => {
                                    if (activeTab === 0) {
                                        if (selectedIds.length > 0) {
                                            const seleccionados = rows.filter((r) =>
                                                selectedIds.includes(r.id)
                                            );
                                            setBienvenidaSubtitle(
                                                seleccionados.length > 1
                                                    ? `${seleccionados.length} alumnos seleccionados`
                                                    : undefined
                                            );
                                            setBienvenidaAlumnos(seleccionados);
                                        } else {
                                            const pendientes = MOCK_CONFIRMADAS.filter(
                                                (r) => r.estado !== "Bienvenida entregada"
                                            );
                                            setBienvenidaSubtitle(
                                                `${pendientes.length} alumnos con bienvenida pendiente`
                                            );
                                            setBienvenidaAlumnos(pendientes);
                                        }
                                    } else {
                                        if (selectedIds.length > 0) {
                                            setAltaUnicaAlumnos(
                                                rows.filter((r) => selectedIds.includes(r.id))
                                            );
                                        } else {
                                            setAltaUnicaAlumnos(MOCK_SOLICITUDES);
                                        }
                                    }
                                }}
                                >
                                    {activeTab === 0 ? "Enviar bienvenida" : "Convertir a Alta Única"}
                                </Button>
                                <Button
                                    variant="outlined"
                                    iconPosition="start"
                                    icon={<FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />}
                                    sxProps={{ height: "40px" }}
                                    onClick={() => {
                                    if (activeTab === 0) {
                                        if (selectedIds.length > 0) {
                                            const seleccionados = rows.filter((r) =>
                                                selectedIds.includes(r.id)
                                            );
                                            setBienvenidaSubtitle(
                                                seleccionados.length > 1
                                                    ? `${seleccionados.length} alumnos seleccionados`
                                                    : undefined
                                            );
                                            setBienvenidaAlumnos(seleccionados);
                                        } else {
                                            const pendientes = MOCK_CONFIRMADAS.filter(
                                                (r) => r.estado !== "Bienvenida entregada"
                                            );
                                            setBienvenidaSubtitle(
                                                `${pendientes.length} alumnos con bienvenida pendiente`
                                            );
                                            setBienvenidaAlumnos(pendientes);
                                        }
                                    } else {
                                        if (selectedIds.length > 0) {
                                            setAltaUnicaAlumnos(
                                                rows.filter((r) => selectedIds.includes(r.id))
                                            );
                                        } else {
                                            setAltaUnicaAlumnos(MOCK_SOLICITUDES);
                                        }
                                    }
                                }}
                                >
                                    Descargar
                                </Button>
                                <Box
                                    component="button"
                                    type="button"
                                    onClick={() => setSelectedIds([])}
                                    sx={{
                                        border: "none",
                                        background: "transparent",
                                        cursor: "pointer",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                        color: "#6B7280",
                                        px: 1,
                                        "&:hover": { color: "#111827" },
                                    }}
                                >
                                    Quitar selección
                                </Box>
                            </>
                        ) : (
                            <Button
                                iconPosition="start"
                                icon={
                                    activeTab === 0 ? (
                                        <MailOutlineIcon sx={{ fontSize: 17 }} />
                                    ) : (
                                        <PersonAddAlt1OutlinedIcon sx={{ fontSize: 17 }} />
                                    )
                                }
                                sxProps={{
                                    backgroundColor: "#111827",
                                    color: "#FFFFFF",
                                    "&:hover": { backgroundColor: "#1F2937" },
                                    height: "40px",
                                }}
                                onClick={() => {
                                    if (activeTab === 0) {
                                        if (selectedIds.length > 0) {
                                            const seleccionados = rows.filter((r) =>
                                                selectedIds.includes(r.id)
                                            );
                                            setBienvenidaSubtitle(
                                                seleccionados.length > 1
                                                    ? `${seleccionados.length} alumnos seleccionados`
                                                    : undefined
                                            );
                                            setBienvenidaAlumnos(seleccionados);
                                        } else {
                                            const pendientes = MOCK_CONFIRMADAS.filter(
                                                (r) => r.estado !== "Bienvenida entregada"
                                            );
                                            setBienvenidaSubtitle(
                                                `${pendientes.length} alumnos con bienvenida pendiente`
                                            );
                                            setBienvenidaAlumnos(pendientes);
                                        }
                                    } else {
                                        if (selectedIds.length > 0) {
                                            setAltaUnicaAlumnos(
                                                rows.filter((r) => selectedIds.includes(r.id))
                                            );
                                        } else {
                                            setAltaUnicaAlumnos(MOCK_SOLICITUDES);
                                        }
                                    }
                                }}
                            >
                                {activeTab === 0
                                    ? "Enviar correo de bienvenida"
                                    : "Convertir pendientes a Alta Única"}
                            </Button>
                        )}
                    </Box>
                </Box>

                {/* Tabla */}
                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ backgroundColor: "#FAFAFA" }}>
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        size="small"
                                        checked={rows.length > 0 && selectedIds.length === rows.length}
                                        onChange={(e) => toggleSelectAll(e.target.checked)}
                                    />
                                </TableCell>
                                <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>ALUMNO</TableCell>
                                <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>CORREO</TableCell>
                                <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>TELÉFONO</TableCell>
                                <TableCell sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>ESTADO</TableCell>
                                <TableCell align="right" sx={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>
                                    ACCIONES
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((row) => {
                                const badge = getEstadoBadge(row.estado);
                                return (
                                    <TableRow key={row.id} hover>
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                size="small"
                                                checked={selectedIds.includes(row.id)}
                                                onChange={() => toggleRow(row.id)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 0.5 }}>
                                                <Avatar
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        fontSize: "12px",
                                                        fontWeight: 600,
                                                        backgroundColor: "#F3F4F6",
                                                        color: "#4B5563",
                                                    }}
                                                >
                                                    {getInitials(row.nombre)}
                                                </Avatar>
                                                <Box>
                                                    <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                                                        {row.nombre}
                                                    </Typography>
                                                    <Typography sx={{ fontSize: "11px", color: "#6B7280" }}>
                                                        {row.matricula}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ fontSize: "13px", color: "#374151" }}>{row.correo}</TableCell>
                                        <TableCell sx={{ fontSize: "13px", color: "#374151" }}>{row.telefono}</TableCell>
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "5px",
                                                    px: 1,
                                                    py: 0.25,
                                                    borderRadius: "999px",
                                                    backgroundColor: badge.bg,
                                                    border: `1px solid ${badge.border}`,
                                                    color: badge.color,
                                                    fontSize: "11.5px",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                <Box component="span" sx={{ fontSize: "9px" }}>●</Box>
                                                {row.estado}
                                            </Box>
                                        </TableCell>
                                        <TableCell align="right">
                                            {activeTab === 0 ? (
                                                <Box sx={{ display: "inline-flex", gap: 0.75 }}>
                                                    <Tooltip title="Ver credenciales de acceso" placement="top">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setCredencialesAlumno(row)}
                                                            sx={{ border: "1px solid #E5E7EB", borderRadius: "6px", p: "5px" }}
                                                        >
                                                            <KeyOutlinedIcon sx={{ fontSize: 15, color: "#4B5563" }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Enviar correo de bienvenida" placement="top">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => {
                                                                setBienvenidaSubtitle(undefined);
                                                                setBienvenidaAlumnos([row]);
                                                            }}
                                                            sx={{ border: "1px solid #E5E7EB", borderRadius: "6px", p: "5px" }}
                                                        >
                                                            <MailOutlineIcon sx={{ fontSize: 15, color: "#4B5563" }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Editar datos de contacto" placement="top">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setContactoAlumno(row)}
                                                            sx={{ border: "1px solid #E5E7EB", borderRadius: "6px", p: "5px" }}
                                                        >
                                                            <PersonOutlineOutlinedIcon sx={{ fontSize: 15, color: "#4B5563" }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            ) : (
                                                <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                                                    <Tooltip title="Editar datos de contacto" placement="top">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setContactoAlumno(row)}
                                                            sx={{ border: "1px solid #E5E7EB", borderRadius: "6px", p: "5px" }}
                                                        >
                                                            <PersonOutlineOutlinedIcon sx={{ fontSize: 15, color: "#4B5563" }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Convertir a alta única" placement="top">
                                                        <Button
                                                            size="small"
                                                            sxProps={{
                                                                backgroundColor: "#111827",
                                                                color: "#FFFFFF",
                                                                fontSize: "12px",
                                                                px: 1.5,
                                                                py: 0.5,
                                                                "&:hover": { backgroundColor: "#1F2937" },
                                                            }}
                                                            onClick={() => setAltaUnicaAlumnos([row])}
                                                        >
                                                            Alta Única
                                                        </Button>
                                                    </Tooltip>
                                                </Box>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            </BoxContainer>

            <CredencialesAccesoDialog
                open={Boolean(credencialesAlumno)}
                onClose={() => setCredencialesAlumno(null)}
                alumno={credencialesAlumno}
            />

            <EnviarBienvenidaDialog
                open={bienvenidaAlumnos.length > 0}
                onClose={() => {
                    setBienvenidaAlumnos([]);
                    setBienvenidaSubtitle(undefined);
                }}
                alumnos={bienvenidaAlumnos}
                subtitle={bienvenidaSubtitle}
            />

            <EditarDatosContactoDialog
                open={Boolean(contactoAlumno)}
                onClose={() => setContactoAlumno(null)}
                alumno={contactoAlumno}
            />

            <ConvertirAltaUnicaDialog
                open={altaUnicaAlumnos.length > 0}
                onClose={() => setAltaUnicaAlumnos([])}
                alumnos={altaUnicaAlumnos}
                periodoCodigo={formattedId}
            />
        </Box>
    );
};
