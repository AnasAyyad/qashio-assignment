"use client";

import { Box, Skeleton, Stack } from "@mui/material";

export default function ReportFallback() {
  return (
    <Stack spacing={2}>
      <Skeleton variant="text" width={220} height={36} />
      <Skeleton variant="text" width={320} height={24} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} variant="rounded" height={110} />
        ))}
      </Box>
      <Skeleton variant="rounded" height={180} />
    </Stack>
  );
}
