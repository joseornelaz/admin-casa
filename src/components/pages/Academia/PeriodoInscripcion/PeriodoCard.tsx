import React from "react";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import Button from "../../../atoms/Button/Button";
import { BoxContainer } from "../../../atoms/BoxContainer/BoxContainer";
import type { PeriodoInscripcion } from "../../../../types/PeriodoInscripcion.interface";
import { formatFriendlyDate } from "../../../../utils/Helpers";

type PeriodoCardProps = {
    item: PeriodoInscripcion;
    handleDetail: (item: PeriodoInscripcion) => void;
    handleEdit?: (item: PeriodoInscripcion) => void;
};

const getIdBadgeStyle = (estatus: string, tipo: string) => {
    if (estatus === "CERRADO" || estatus === "PROGRAMADO") {
        return {
            bg: "#F3F4F6",
            border: "#E5E7EB",
            color: "#6B7280",
            strike: true,
        };
    }
    if (tipo === "PRUEBA") {
        return {
            bg: "#EFF6FF",
            border: "#BFDBFE",
            color: "#2563EB",
            strike: false,
        };
    }
    return {
        bg: "#FFF7ED",
        border: "#FED7AA",
        color: "#C25E00",
        strike: false,
    };
};

const getStatusBadgeStyle = (estatus: string) => {
    if (estatus === "CERRADO") {
        return { bg: "#F3F4F6", border: "#D1D5DB", color: "#4B5563" };
    }
    if (estatus === "PROGRAMADO") {
        return { bg: "#EFF6FF", border: "#BFDBFE", color: "#2563EB" };
    }
    return { bg: "#ECFDF5", border: "#A7F3D0", color: "#059669" };
};

export const PeriodoCard: React.FC<PeriodoCardProps> = ({ item, handleDetail, handleEdit }) => {
    const data = item as any;
    const estatus = (item.estatusPeriodo || "ACTIVA").toUpperCase();
    const tipo = (data.tipoPeriodo || "NORMAL").toUpperCase();
    const isCerrado = estatus === "CERRADO";

    const idStyle = getIdBadgeStyle(estatus, tipo);
    const statusStyle = getStatusBadgeStyle(estatus);
    const formattedId = `PERIODO-${String(item.id).padStart(4, "0")}`;

    const organizacion = data.organizacion || "Coppel";
    const programa = data.programa || "IDS Coppel";
    const plan = data.plan || "IDS Coppel 2022";
    const generacion = data.generacion || "Gen. 2025";

    const orgColor =
        isCerrado || estatus === "PROGRAMADO"
            ? "#4B5563"
            : organizacion.toLowerCase().includes("ag")
            ? "#2563EB"
            : "#C25E00";

    return (
        <BoxContainer
            key={item.id}
            sxProps={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                backgroundColor: "#FFFFFF",
                p: "16px",
                borderRadius: "12px",
                border: "1px solid #E5E7EB",
                boxShadow: "0 1px 2px rgba(0, 0, 0, 0.03)",
            }}
        >
            {/* Fila superior: ID, tipo y estatus */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Box
                    sx={{
                        px: 1,
                        py: 0.25,
                        borderRadius: "6px",
                        backgroundColor: idStyle.bg,
                        border: `1px solid ${idStyle.border}`,
                        color: idStyle.color,
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.02em",
                        textDecoration: idStyle.strike ? "line-through" : "none",
                    }}
                >
                    {formattedId}
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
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
                        {tipo}
                    </Box>
                    <Box
                        sx={{
                            px: 1,
                            py: 0.25,
                            borderRadius: "6px",
                            backgroundColor: statusStyle.bg,
                            border: `1px solid ${statusStyle.border}`,
                            color: statusStyle.color,
                            fontSize: "11px",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                        }}
                    >
                        <Box component="span" sx={{ fontSize: "9px", lineHeight: 1 }}>
                            ●
                        </Box>
                        {estatus}
                    </Box>
                </Box>
            </Box>

            {/* Título y breadcrumb institucional */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <Typography component="h5" sx={{ fontSize: "15px", fontWeight: 600, lineHeight: 1.3, color: "#111827" }}>
                    {item.nombrePeriodo}
                </Typography>
                <Typography sx={{ fontSize: "12px", color: "#6B7280", lineHeight: 1.4 }}>
                    <Box component="span" sx={{ color: orgColor, fontWeight: 600 }}>
                        {organizacion}
                    </Box>
                    {` · ${programa} · ${plan} · ${generacion}`}
                </Typography>
            </Box>

            <Divider />

            {/* Contadores */}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                    <Typography sx={{ fontSize: "16px", fontWeight: 700, lineHeight: 1.2, color: "#111827" }}>
                        {data.solicitudes ?? 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6B7280", fontSize: "12px" }}>
                        solicitudes
                    </Typography>
                </Box>
                <Box>
                    <Typography sx={{ fontSize: "16px", fontWeight: 700, lineHeight: 1.2, color: "#111827" }}>
                        {data.confirmadas ?? 0}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6B7280", fontSize: "12px" }}>
                        confirmadas
                    </Typography>
                </Box>
            </Box>

            {/* Rango de fechas */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    backgroundColor: "background.default",
                    border: "1px solid #E5E7EB",
                    borderRadius: "8px",
                    px: 1.5,
                    py: 0.75,
                    color: "#6B7280",
                }}
            >
                <CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} />
                <Typography sx={{ fontSize: "12px", color: "#374151" }}>
                    {formatFriendlyDate(item.inicioInscripcion)}
                </Typography>
                <ChevronRightOutlinedIcon sx={{ fontSize: 15, color: "#9CA3AF" }} />
                <Typography sx={{ fontSize: "12px", color: "#374151" }}>
                    {formatFriendlyDate(item.finInscripcion)}
                </Typography>
            </Box>

            {/* Metadatos de creación y edición */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.75,
                    backgroundColor: "background.default",
                    border: "1px solid #E5E7EB",
                    borderRadius: "8px",
                    p: 1.25,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: "#6B7280" }}>
                    <PersonOutlineOutlinedIcon sx={{ fontSize: 15 }} />
                    <Typography sx={{ fontSize: "11.5px", color: "#6B7280" }}>
                        Creado por{" "}
                        <Box component="strong" sx={{ color: "#374151", fontWeight: 600 }}>
                            {data.creadoPor ?? "Sistema"}
                        </Box>{" "}
                        · {formatFriendlyDate(item.fechaCreacion ?? "")}
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: "#6B7280" }}>
                    <EditOutlinedIcon sx={{ fontSize: 15 }} />
                    <Typography sx={{ fontSize: "11.5px", color: "#6B7280" }}>
                        Última edición por{" "}
                        <Box component="strong" sx={{ color: "#374151", fontWeight: 600 }}>
                            {data.ultimaEdicionPor ?? "Sistema"}
                        </Box>{" "}
                        · {formatFriendlyDate(data.fechaUltimaEdicion ?? item.fechaCreacion)}
                    </Typography>
                </Box>
            </Box>

            {/* Acciones inferiores */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: "auto" }}>
                {!isCerrado && (
                    <IconButton
                        size="small"
                        aria-label="Editar periodo"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEdit?.(item);
                        }}
                        sx={{ border: "1px solid #E5E7EB", borderRadius: "8px", p: "6px", color: "#4B5563" }}
                    >
                        <EditOutlinedIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                )}
                <IconButton
                    size="small"
                    aria-label="Descargar periodo"
                    sx={{ border: "1px solid #E5E7EB", borderRadius: "8px", p: "6px", color: "#4B5563" }}
                >
                    <FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />
                </IconButton>
                <Box sx={{ flex: 1 }}>
                    <Button
                        variant="outlined"
                        onClick={() => handleDetail(item)}
                        fullWidth
                        iconPosition="end"
                        icon={<ChevronRightOutlinedIcon />}
                    >
                        Ver detalles
                    </Button>
                </Box>
            </Box>
        </BoxContainer>
    );
};
