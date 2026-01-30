"use client";

import { Box, Paper, Stack, Typography } from "@mui/material";
import { formatMoney } from "@/app/utils/format";

type ReportStatCardProps = {
  label: string;
  value: string;
  currency: string;
  tone: "success" | "danger" | "neutral";
};

const toneStyles = {
  success: { bg: "rgba(34, 197, 94, 0.12)", color: "#147a3c" },
  danger: { bg: "rgba(239, 68, 68, 0.12)", color: "#b91c1c" },
  neutral: { bg: "rgba(59, 130, 246, 0.12)", color: "#1d4ed8" },
};

export default function ReportStatCard({
  label,
  value,
  currency,
  tone,
}: ReportStatCardProps) {
  const styles = toneStyles[tone];
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        p: 2.5,
        bgcolor: "common.white",
      }}
    >
      <Stack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {formatMoney(value, currency)}
        </Typography>
        <Box
          sx={{
            width: 42,
            height: 6,
            borderRadius: 999,
            bgcolor: styles.bg,
          }}
        />
      </Stack>
    </Paper>
  );
}
