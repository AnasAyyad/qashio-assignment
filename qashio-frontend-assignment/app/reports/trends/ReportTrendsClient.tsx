"use client";

import { Alert, Box, Skeleton, Stack, Typography } from "@mui/material";
import { format } from "date-fns";
import ReportShell from "@/app/components/ReportShell";
import ReportTabs from "@/app/components/ReportTabs";
import ReportFilters from "@/app/components/ReportFilters";
import TrendChart from "@/app/components/TrendChart";
import { useReportFilters } from "@/app/hooks/useReportFilters";
import { useReportTrendsQuery } from "@/app/hooks/useReports";

export default function ReportTrendsClient() {
  const {
    startDate,
    endDate,
    currency,
    setStartDate,
    setEndDate,
    setCurrency,
    applyPreset,
    queryParams,
  } = useReportFilters();

  const { data, isLoading, isError } = useReportTrendsQuery(queryParams);
  const points = data?.points ?? [];

  const displayRange =
    startDate && endDate
      ? `${format(startDate, "dd MMM yyyy")} — ${format(
          endDate,
          "dd MMM yyyy",
        )}`
      : "Select a date range";

  return (
    <ReportShell
      title="Trend Report"
      subtitle="Income vs expense over time"
      tabs={<ReportTabs />}
      filters={
        <ReportFilters
          startDate={startDate}
          endDate={endDate}
          currency={currency}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          setCurrency={setCurrency}
          onPreset={applyPreset}
        />
      }
    >
      <Stack spacing={2}>
        <Typography variant="body2" color="text.secondary">
          {displayRange}
        </Typography>

        {isError && (
          <Alert severity="error">
            Failed to load trend data. Please try again.
          </Alert>
        )}

        {isLoading ? (
          <Skeleton variant="rounded" height={280} />
        ) : points.length ? (
          <TrendChart points={points} currency={currency} />
        ) : (
          <Box
            sx={{
              mt: 2,
              p: 3,
              borderRadius: 3,
              border: "1px dashed",
              borderColor: "divider",
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            No transactions found in this range.
          </Box>
        )}
      </Stack>
    </ReportShell>
  );
}
