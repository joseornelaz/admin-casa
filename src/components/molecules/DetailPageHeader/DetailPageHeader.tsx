import React from "react";
import { Box, IconButton, Typography } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export type DetailPageHeaderProps = {
    title: string;
    subtitle?: string;
    breadcrumbs: string[];
    onBack?: () => void;
    onForward?: () => void;
    backDisabled?: boolean;
    forwardDisabled?: boolean;
};

export const DetailPageHeader: React.FC<DetailPageHeaderProps> = ({
    title,
    subtitle,
    breadcrumbs,
    onBack,
    onForward,
    backDisabled = false,
    forwardDisabled,
}) => {
    const isBackDisabled = backDisabled || !onBack;
    const isForwardDisabled = forwardDisabled ?? !onForward;

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "#111827" }}>
                {title}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={onBack}
                        disabled={isBackDisabled}
                        sx={{
                            border: "1px solid #E5E7EB",
                            borderRadius: "6px",
                            p: "2px",
                            backgroundColor: "#FFF",
                        }}
                    >
                        <ChevronLeftIcon
                            sx={{ fontSize: 16, color: isBackDisabled ? "#9CA3AF" : "#4B5563" }}
                        />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={onForward}
                        disabled={isForwardDisabled}
                        sx={{
                            border: "1px solid #E5E7EB",
                            borderRadius: "6px",
                            p: "2px",
                            backgroundColor: "#FFF",
                        }}
                    >
                        <ChevronRightIcon
                            sx={{ fontSize: 16, color: isForwardDisabled ? "#9CA3AF" : "#4B5563" }}
                        />
                    </IconButton>
                </Box>

                {breadcrumbs.length > 0 && (
                    <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>
                        {breadcrumbs.map((item, index) => {
                            const isLast = index === breadcrumbs.length - 1;
                            return (
                                <React.Fragment key={`${item}-${index}`}>
                                    {index > 0 && "\u00A0\u00A0\u00A0›\u00A0\u00A0\u00A0"}
                                    {isLast ? (
                                        <Box component="span" sx={{ color: "#111827", fontWeight: 600 }}>
                                            {item}
                                        </Box>
                                    ) : (
                                        item
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </Typography>
                )}
            </Box>

            {subtitle && (
                <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                    {subtitle}
                </Typography>
            )}
        </Box>
    );
};
