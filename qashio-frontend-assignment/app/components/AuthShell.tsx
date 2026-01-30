"use client";

import { Box, Container, Paper, Stack, Typography } from "@mui/material";
import type { AuthShellProps } from "@/app/types/ui";

export default function AuthShell({
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "0.9fr 1.1fr" },
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          px: 8,
          py: 6,
          background:
            "linear-gradient(135deg, #f3efe7 0%, #efe6d6 55%, #e6d9c3 100%)",
          borderRight: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack spacing={2}>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Qashio
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Expense tracking that feels calm, clear, and in control.
          </Typography>
        </Stack>

        <Box
          component="img"
          src="/images/finance-illustration.png"
          alt="Finance illustration"
          sx={{
            width: "100%",
            maxWidth: 360,
            alignSelf: "center",
            my: 4,
          }}
        />

        <Stack spacing={1.5} color="text.secondary">
          <Typography>• Track income & expenses with confidence</Typography>
          <Typography>• Keep budgets visible and up to date</Typography>
          <Typography>• Export insights in a click</Typography>
        </Stack>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, md: 6 },
          py: { xs: 6, md: 10 },
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "0 30px 60px rgba(28, 25, 23, 0.08)",
            }}
          >
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Typography variant="h4">{title}</Typography>
                <Typography color="text.secondary">{subtitle}</Typography>
              </Stack>
              {children}
            </Stack>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}
