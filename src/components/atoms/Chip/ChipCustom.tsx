import Chip, { type ChipProps } from "@mui/material/Chip";

const chipSx = (isActive: boolean = true) => ({
    backgroundColor: isActive ? '#111111' : 'transparent',
    color: isActive ? '#FFFFFF' : '#666666',
    border: isActive ? 'none' : '1px solid #E5E5E0',
    fontWeight: isActive ? 500 : 400,
    borderRadius: '20px',
    padding: '4px 8px',
    '&:hover': {
        backgroundColor: isActive ? '#222222' : '#F0F0EC'
    },
    '& .MuiChip-deleteIcon': {
        color: isActive ? '#FFFFFF' : '#666666',
        '&:hover': { color: isActive ? '#FFFFFF' : '#666666' }
    }
});

type ChipCustomProps = ChipProps & {
    isActive?: boolean;
};

export const ChipCustom: React.FC<ChipCustomProps> = ({ label, onClick, onDelete, deleteIcon, sx, isActive }) => {
    return (
        <Chip
            label={label}
            onClick={onClick}
            onDelete={onDelete}
            deleteIcon={deleteIcon}
            sx={{ ...chipSx(isActive), ...sx }}
        />
    );
};