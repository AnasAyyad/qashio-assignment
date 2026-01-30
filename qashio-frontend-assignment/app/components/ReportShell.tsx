"use client";

import { Box, Paper, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

export type ReportShellProps = {
  title: string;
  subtitle?: string;
  tabs?: ReactNode;
  filters?: ReactNode;
  children: ReactNode;
};

export default function ReportShell({
  title,
  subtitle,
  tabs,
  filters,
  children,
}: ReportShellProps) {
  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
        </Box>
      </Stack>

      {tabs}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "rgba(255, 255, 255, 0.9)",
          boxShadow: "0 16px 30px rgba(28, 25, 23, 0.06)",
        }}
      >
        {filters && <Box sx={{ mb: 2 }}>{filters}</Box>}
        {children}
      </Paper>
    </Stack>
  );
}
