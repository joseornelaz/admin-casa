import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  IconButton,
  Link,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LinkIcon from "@mui/icons-material/Link";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

export interface NuevaClaseData {
  planEstudio: string;
  tipoClase: "Masterclass" | "Taller" | "Webinar" | "Asesoría" | "Sesión de tutoría";
  titulo: string;
  linkTutoria: string;
  descripcion: string;
  tipo: string;
  gruposSeleccionados: string[];
  anio: string;
  mes: string;
  dia: string;
  hora: string;
  minuto: string;
}

interface FechaTutoriaRow {
  id: number;
  enlace: string;
  fecha: string;
  hora: string;
  observaciones: string;
}

interface AgregarClaseDialogProps {
  isOpen: boolean;
  cursoNombre?: string;
  gruposDisponibles?: { id: string; nombre: string }[];
  onClose: () => void;
  onSave?: (data: NuevaClaseData) => void;
}

const PLANES_ESTUDIO = [
  "Plan de estudios 2024",
  "Plan de estudios 2025",
  "Plan de estudios 2026",
];

const TIPOS_CLASE: NuevaClaseData["tipoClase"][] = [
  "Masterclass",
  "Taller",
  "Webinar",
  "Asesoría",
  "Sesión de tutoría",
];

const TIPOS_SESION = ["Ordinaria", "Extraordinaria", "Reposición"];

const MESES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

const DEFAULT_GRUPOS = [
  { id: "g1", nombre: "Grupo PRUEBA IDS UMI Autoridad - Diseño de Interfaces I" },
  { id: "g2", nombre: "Grupo PRUEBA IDS UMI Autoridad - Diseño de Interfaces I" },
];

const DEFAULT_FECHAS_TUTORIAS: FechaTutoriaRow[] = [
  {
    id: 316,
    enlace: "https://academiagl-mx.zoom.us/j/123456789",
    fecha: "2026/JUL/9",
    hora: "10:00",
    observaciones: "prueba",
  },
];

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    fontSize: "0.875rem",
    bgcolor: "#FFFFFF",
    "& fieldset": {
      borderColor: "#9CA3AF",
    },
    "&:hover fieldset": {
      borderColor: "#6B7280",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#2563EB",
      borderWidth: "1.5px",
    },
  },
  "& .MuiOutlinedInput-input": {
    py: "9px",
    px: "12px",
  },
};

const selectSx = {
  borderRadius: "10px",
  fontSize: "0.875rem",
  bgcolor: "#FFFFFF",
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#9CA3AF",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#6B7280",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#2563EB",
    borderWidth: "1.5px",
  },
  "& .MuiSelect-select": {
    py: "9px",
    px: "12px",
  },
};

const labelSx = {
  fontSize: "0.78rem",
  fontWeight: 500,
  color: "#4B5563",
  mb: 0.6,
};

export const AgregarClaseDialog: React.FC<AgregarClaseDialogProps> = ({
  isOpen,
  cursoNombre = "Diseño de Interfaces I",
  gruposDisponibles = DEFAULT_GRUPOS,
  onClose,
  onSave,
}) => {
  const [planEstudio, setPlanEstudio] = useState<string>("");
  const [tipoClase, setTipoClase] = useState<NuevaClaseData["tipoClase"]>("Masterclass");
  const [titulo, setTitulo] = useState<string>("");
  const [linkTutoria, setLinkTutoria] = useState<string>("https://academiagl-mx.zoom.us/j/987654321");
  const [descripcion, setDescripcion] = useState<string>("");
  const [tipo, setTipo] = useState<string>("Ordinaria");
  const [gruposSeleccionados, setGruposSeleccionados] = useState<string[]>([]);
  const [anio, setAnio] = useState<string>("2026");
  const [mes, setMes] = useState<string>("JULIO");
  const [dia, setDia] = useState<string>("9");
  const [hora, setHora] = useState<string>("10");
  const [minuto, setMinuto] = useState<string>("00");
  const [fechasTutorias] = useState<FechaTutoriaRow[]>(DEFAULT_FECHAS_TUTORIAS);

  useEffect(() => {
    if (isOpen) {
      setPlanEstudio("");
      setTipoClase("Masterclass");
      setTitulo("");
      setLinkTutoria("https://academiagl-mx.zoom.us/j/987654321");
      setDescripcion("");
      setTipo("Ordinaria");
      setGruposSeleccionados([]);
      setAnio("2026");
      setMes("JULIO");
      setDia("9");
      setHora("10");
      setMinuto("00");
    }
  }, [isOpen]);

  const handleToggleGrupo = (grupoId: string) => {
    setGruposSeleccionados((prev) =>
      prev.includes(grupoId) ? prev.filter((id) => id !== grupoId) : [...prev, grupoId]
    );
  };

  const handleGenerarLink = () => {
    const randomId = Math.floor(100000000 + Math.random() * 900000000);
    setLinkTutoria(`https://academiagl-mx.zoom.us/j/${randomId}`);
  };

  const handleGuardar = () => {
    if (onSave) {
      onSave({
        planEstudio,
        tipoClase,
        titulo,
        linkTutoria,
        descripcion,
        tipo,
        gruposSeleccionados,
        anio,
        mes,
        dia,
        hora,
        minuto,
      });
    }
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          maxWidth: "600px",
          width: "100%",
          p: 0,
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          px: 3,
          pt: 2.5,
          pb: 1.5,
          borderBottom: "1px solid #F3F4F6",
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#6B7280",
              textTransform: "uppercase",
              mb: 0.3,
            }}
          >
            AGREGAR CLASE
          </Typography>
          <Typography
            sx={{
              fontSize: "1.15rem",
              fontWeight: 600,
              color: "#111827",
              lineHeight: 1.3,
            }}
          >
            {cursoNombre}
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          aria-label="Cerrar"
          sx={{ color: "#6B7280", mt: -0.5, mr: -0.5 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Body */}
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Stack spacing={2.2}>
          {/* Fila 1: Planes de estudio, Tipo de clase, Título */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
              gap: 1.5,
            }}
          >
            <Box>
              <Typography sx={labelSx}>Planes de estudio:</Typography>
              <Select
                fullWidth
                displayEmpty
                value={planEstudio}
                onChange={(e) => setPlanEstudio(e.target.value)}
                sx={selectSx}
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Typography sx={{ color: "#6B7280", fontSize: "0.875rem" }} noWrap>
                        Selecciona un plan de es...
                      </Typography>
                    );
                  }
                  return selected;
                }}
              >
                {PLANES_ESTUDIO.map((plan) => (
                  <MenuItem key={plan} value={plan} sx={{ fontSize: "0.875rem" }}>
                    {plan}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            <Box>
              <Typography sx={labelSx}>Tipo de clase:</Typography>
              <Select
                fullWidth
                value={tipoClase}
                onChange={(e) => setTipoClase(e.target.value as NuevaClaseData["tipoClase"])}
                sx={selectSx}
              >
                {TIPOS_CLASE.map((item) => (
                  <MenuItem key={item} value={item} sx={{ fontSize: "0.875rem" }}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            <Box>
              <Typography sx={labelSx}>Título:</Typography>
              <TextField
                fullWidth
                placeholder="Título"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                sx={fieldSx}
              />
            </Box>
          </Box>

          {/* Fila 2: Link de tutoría */}
          <Box>
            <Typography sx={labelSx}>Link de tutoría:</Typography>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <TextField
                fullWidth
                value={linkTutoria}
                onChange={(e) => setLinkTutoria(e.target.value)}
                placeholder="https://academiagl-mx.zoom.us/..."
                sx={fieldSx}
              />
              <Button
                variant="outlined"
                onClick={handleGenerarLink}
                startIcon={<LinkIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: "none",
                  borderRadius: "10px",
                  borderColor: "#D1D5DB",
                  color: "#4B5563",
                  fontWeight: 500,
                  fontSize: "0.85rem",
                  px: 2,
                  py: "8.5px",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  "&:hover": {
                    borderColor: "#9CA3AF",
                    bgcolor: "background.default",
                  },
                }}
              >
                Generar link
              </Button>
            </Stack>
            <Typography sx={{ fontSize: "0.73rem", color: "#6B7280", mt: 0.6 }}>
              Si todavía no tienes el enlace, genera uno para la clase.
            </Typography>
          </Box>

          {/* Fila 3: Descripción */}
          <Box>
            <Typography sx={labelSx}>Descripción:</Typography>
            <TextField
              fullWidth
              multiline
              minRows={2}
              placeholder="Descripción del video"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              sx={{
                ...fieldSx,
                "& .MuiOutlinedInput-root": {
                  ...fieldSx["& .MuiOutlinedInput-root"],
                  p: 0,
                },
                "& .MuiOutlinedInput-input": {
                  py: "10px",
                  px: "12px",
                },
              }}
            />
          </Box>

          {/* Fila 4: Tipo */}
          <Box>
            <Typography sx={labelSx}>Tipo:</Typography>
            <Select
              fullWidth
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              sx={selectSx}
            >
              {TIPOS_SESION.map((t) => (
                <MenuItem key={t} value={t} sx={{ fontSize: "0.875rem" }}>
                  {t}
                </MenuItem>
              ))}
            </Select>
          </Box>

          {/* Fila 5: Grupos */}
          <Box>
            <Typography sx={labelSx}>Grupos:</Typography>
            <Stack spacing={0.2}>
              {gruposDisponibles.map((grupo, idx) => (
                <FormControlLabel
                  key={`${grupo.id}-${idx}`}
                  control={
                    <Checkbox
                      size="small"
                      checked={gruposSeleccionados.includes(grupo.id)}
                      onChange={() => handleToggleGrupo(grupo.id)}
                      sx={{
                        color: "#6B7280",
                        py: 0.5,
                        "&.Mui-checked": { color: "#111827" },
                      }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.85rem", color: "#374151" }}>
                      {grupo.nombre}
                    </Typography>
                  }
                  sx={{ mx: 0 }}
                />
              ))}
            </Stack>
          </Box>

          {/* Fila 6: AÑO/MES/DIA y HORA/MINUTO */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1.35fr 1fr" },
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ ...labelSx, textTransform: "uppercase", fontSize: "0.75rem" }}>
                AÑO/MES/DIA:
              </Typography>
              <Stack direction="row" spacing={1}>
                <TextField
                  value={anio}
                  onChange={(e) => setAnio(e.target.value)}
                  sx={{ ...fieldSx, width: "86px" }}
                />
                <Select
                  value={mes}
                  onChange={(e) => setMes(e.target.value)}
                  sx={{ ...selectSx, flex: 1 }}
                >
                  {MESES.map((m) => (
                    <MenuItem key={m} value={m} sx={{ fontSize: "0.875rem" }}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
                <TextField
                  value={dia}
                  onChange={(e) => setDia(e.target.value)}
                  sx={{ ...fieldSx, width: "68px" }}
                />
              </Stack>
            </Box>

            <Box>
              <Typography sx={{ ...labelSx, textTransform: "uppercase", fontSize: "0.75rem" }}>
                HORA/MINUTO:
              </Typography>
              <Stack direction="row" spacing={1}>
                <TextField
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  sx={{ ...fieldSx, flex: 1 }}
                />
                <TextField
                  value={minuto}
                  onChange={(e) => setMinuto(e.target.value)}
                  sx={{ ...fieldSx, flex: 1 }}
                />
              </Stack>
            </Box>
          </Box>

          {/* Fila 7: Fechas de tutorías */}
          <Box>
            <Typography sx={{ ...labelSx, fontWeight: 600, color: "#374151", mb: 1 }}>
              Fechas de tutorías
            </Typography>
            <Box
              sx={{
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                overflow: "hidden",
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F3F4F6" }}>
                    <TableCell sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563", py: 1.2 }}>
                      ID
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563", py: 1.2 }}>
                      ENLACE DE TUTORÍA
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563", py: 1.2 }}>
                      FECHA
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563", py: 1.2 }}>
                      HORA
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563", py: 1.2 }}>
                      OBSERVACIONES
                    </TableCell>
                    <TableCell sx={{ py: 1.2 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fechasTutorias.map((row) => (
                    <TableRow key={row.id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                      <TableCell sx={{ fontSize: "0.82rem", color: "#374151", py: 1.4 }}>
                        {row.id}
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.82rem", py: 1.4 }}>
                        <Link
                          href={row.enlace}
                          target="_blank"
                          rel="noopener noreferrer"
                          underline="hover"
                          sx={{ color: "#2563EB", fontWeight: 500 }}
                        >
                          link
                        </Link>
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.82rem", color: "#374151", py: 1.4 }}>
                        {row.fecha}
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.82rem", color: "#374151", py: 1.4 }}>
                        {row.hora}
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.82rem", color: "#374151", py: 1.4 }}>
                        {row.observaciones}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: "0.82rem", color: "#6B7280", py: 1.4 }}>
                        —
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Box>
        </Stack>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={handleGuardar}
          startIcon={<SaveOutlinedIcon sx={{ fontSize: 18 }} />}
          sx={{
            textTransform: "none",
            bgcolor: "#111827",
            color: "#FFFFFF",
            borderRadius: "10px",
            fontWeight: 600,
            fontSize: "0.875rem",
            px: 2.5,
            py: 1,
            "&:hover": { bgcolor: "#1F2937" },
          }}
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
};
