"use client";

import { Alert, Box, Skeleton, Stack, Typography } from "@mui/material";
import { format } from "date-fns";
import ReportShell from "@/app/components/ReportShell";
import ReportTabs from "@/app/components/ReportTabs";
import ReportFilters from "@/app/components/ReportFilters";
import ReportStatCard from "@/app/components/ReportStatCard";
import { useReportFilters } from "@/app/hooks/useReportFilters";
import { useReportSummaryQuery } from "@/app/hooks/useReports";

export default function ReportSummaryClient() {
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

  const { data, isLoading, isError } = useReportSummaryQuery(queryParams);

  const displayRange =
    startDate && endDate
      ? `${format(startDate, "dd MMM yyyy")} — ${format(
          endDate,
          "dd MMM yyyy",
        )}`
      : "Select a date range";

  return (
    <ReportShell
      title="Summary Report"
      subtitle="Income, expense, and net for the selected range"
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
            Failed to load summary. Please adjust the date range and try again.
          </Alert>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {isLoading ? (
            <>
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} variant="rounded" height={120} />
              ))}
            </>
          ) : (
            <>
              <ReportStatCard
                label="Total income"
                value={data?.totals.income ?? "0"}
                currency={currency}
                tone="success"
              />
              <ReportStatCard
                label="Total expense"
                value={data?.totals.expense ?? "0"}
                currency={currency}
                tone="danger"
              />
              <ReportStatCard
                label="Net balance"
                value={data?.totals.net ?? "0"}
                currency={currency}
                tone="neutral"
              />
            </>
          )}
        </Box>

        {!isLoading &&
          data &&
          data.totals.income === "0" &&
          data.totals.expense === "0" && (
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
