import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Button from "../../../atoms/Button/Button";
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { Search } from "../../../molecules/Search/Search";
import { PeriodoCard } from "./PeriodoCard";
import { BoxContainer } from "../../../atoms/BoxContainer/BoxContainer";
import { RegistroPeriodoInscripcionDialog } from "../../../molecules/Dialogs/RegistroPeriodoInscripcionDialog/RegistroPeriodoInscripcionDialog";
import { ImportarPeriodosExcelDialog } from "../../../molecules/Dialogs/ImportarPeriodosExcelDialog/ImportarPeriodosExcelDialog";
import React from "react";
import { GetPeriodosInscripcion } from "../../../../services/PeriodoInscripcionService";
import type { PeriodoInscripcion as PeriodoInscripcionInterface } from "../../../../types/PeriodoInscripcion.interface";
import { LoadingCircular } from "../../../molecules/LoadingCircular/LoadingCircular";
import { PeriodoDetalles } from "./PeriodoDetalles";
import { DetailPageHeader } from "../../../molecules/DetailPageHeader/DetailPageHeader";

const PeriodoInscripcion: React.FC = () => {
    const [isOpenRegistrar, setIsOpenRegistrar] = React.useState(false);
    const [isOpenImportarExcel, setIsOpenImportarExcel] = React.useState(false);
    const [selectedPeriodo, setSelectedPeriodo] = React.useState<PeriodoInscripcionInterface | null>(null);
    const [showDetails, setShowDetails] = React.useState<boolean>(false);

    const { data: PeriodoInscripcionData, isLoading } = GetPeriodosInscripcion();

    const handleDetail = (item: PeriodoInscripcionInterface) => {
        setSelectedPeriodo(item);
        setShowDetails(true);
    }

    const handleEdit = (item: PeriodoInscripcionInterface) => {
        setSelectedPeriodo(item);
        setIsOpenRegistrar(true);
    }

    const handleBack = () => {
        setShowDetails(false);
    }

    if (isLoading) {
        return <LoadingCircular />;
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px'}}>
            {
                showDetails 
                ? (
                    <PeriodoDetalles
                        idPeriodo={selectedPeriodo?.id ?? 1}
                        periodo={selectedPeriodo}
                        goBack={handleBack}
                        onEdit={handleEdit}
                    />
                )
                : 
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between'}}>
                        {/* <TitleHeader text="Periodos de inscripción" subTitle="Monitorea y gestiona los periodos de inscripción de cada materia" /> */}
                        <DetailPageHeader
                            title="Periodos de inscripción"
                            subtitle="Las fechas en que se puede inscribir un alumno nuevo en cada ruta."
                            breadcrumbs={["Inicio", "Académico", "Periodos de inscripción"]}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                            <Button
                                variant="outlined"
                                onClick={() => setIsOpenImportarExcel(true)}
                                iconPosition="start"
                                icon={<UploadFileOutlinedIcon sx={{ color: '#16A34A' }} />}
                                sxProps={{
                                    backgroundColor: '#FFFFFF',
                                    borderColor: '#E5E7EB',
                                    color: '#4B5563',
                                    '&:hover': {
                                        backgroundColor: '#F9FAFB',
                                        borderColor: '#D1D5DB',
                                    },
                                }}
                            >
                                Importar periodos desde Excel
                            </Button>
                            <Button onClick={() => setIsOpenRegistrar(true)} iconPosition="start" icon={<AddOutlinedIcon />}>
                                Crear periodo
                            </Button>
                        </Box>
                    </Box>
                    <Search />
                    {
                        isLoading ? 
                            <LoadingCircular /> 
                        : 
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', mt: 1 }}>
                                {/* Encabezado de sección y filtros activos */}
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                        Periodos de inscripción ({PeriodoInscripcionData?.length ?? 0})
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {['Normal', 'Activas', 'Habilitadas'].map((filter) => (
                                            <Chip
                                                key={filter}
                                                label={filter}
                                                size="small"
                                                onDelete={() => {}}
                                                sx={{
                                                    backgroundColor: '#EEF2FF',
                                                    color: '#3B5BDB',
                                                    fontWeight: 500,
                                                    '& .MuiChip-deleteIcon': {
                                                        color: '#3B5BDB',
                                                        fontSize: '16px',
                                                    },
                                                }}
                                            />
                                        ))}
                                    </Box>
                                </Box>

                                {/* Grid de tarjetas de periodos */}
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: {
                                            xs: '1fr',
                                            sm: 'repeat(2, 1fr)',
                                            lg: 'repeat(4, 1fr)',
                                        },
                                        gap: '16px',
                                    }}
                                >
                                    {PeriodoInscripcionData?.map((item: PeriodoInscripcionInterface) => (
                                        <PeriodoCard
                                            key={item.id}
                                            item={item}
                                            handleDetail={handleDetail}
                                            handleEdit={handleEdit}
                                        />
                                    ))}
                                </Box>

                                {/* Calendario de periodos */}
                                <BoxContainer
                                    sxProps={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '16px',
                                        p: '20px',
                                        backgroundColor: '#FFFFFF',
                                        borderRadius: '12px',
                                        border: '1px solid #E5E7EB',
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                                        <Typography sx={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>
                                            Calendario de periodos
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
                                            {[
                                                { label: 'Normal', color: '#C25E00' },
                                                { label: 'Prueba', color: '#2563EB' },
                                                { label: 'Programado / cerrado', color: '#6B7280' },
                                            ].map((legend) => (
                                                <Box key={legend.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                                    <Box
                                                        sx={{
                                                            width: 8,
                                                            height: 8,
                                                            borderRadius: '50%',
                                                            backgroundColor: legend.color,
                                                        }}
                                                    />
                                                    <Typography sx={{ fontSize: '12px', color: '#6B7280' }}>
                                                        {legend.label}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: '120px repeat(6, 1fr)',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Box />
                                        {['Sep 25', 'Oct 25', 'Nov 25', 'Dic 25', 'Ene 26', 'Feb 26'].map((month) => (
                                            <Box
                                                key={month}
                                                sx={{
                                                    borderLeft: '1px solid #F3F4F6',
                                                    borderBottom: '1px solid #F3F4F6',
                                                    py: 1,
                                                    textAlign: 'center',
                                                }}
                                            >
                                                <Typography sx={{ fontSize: '12px', color: '#6B7280', fontWeight: 500 }}>
                                                    {month}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: '#6B7280' }}>
                                        <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                                        <Typography sx={{ fontSize: '12px', color: '#6B7280' }}>
                                            Haz clic en una barra para ver el detalle del periodo.
                                        </Typography>
                                    </Box>
                                </BoxContainer>
                            </Box>
                    }
                </>
            }
            <RegistroPeriodoInscripcionDialog
                isOpen={isOpenRegistrar}
                periodoToEdit={selectedPeriodo}
                close={() => {
                    setIsOpenRegistrar(false);
                    setSelectedPeriodo(null);
                }}
            />
            <ImportarPeriodosExcelDialog
                isOpen={isOpenImportarExcel}
                onClose={() => setIsOpenImportarExcel(false)}
            />
        </Box>
    );
}

export default PeriodoInscripcion;