"use client";

import { Alert, Box, Divider, Skeleton, Stack, Typography } from "@mui/material";
import { format } from "date-fns";
import ReportShell from "@/app/components/ReportShell";
import ReportTabs from "@/app/components/ReportTabs";
import ReportFilters from "@/app/components/ReportFilters";
import { useReportFilters } from "@/app/hooks/useReportFilters";
import { useReportCategoriesQuery } from "@/app/hooks/useReports";
import { formatMoney } from "@/app/utils/format";

export default function ReportCategoriesClient() {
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

  const { data, isLoading, isError } = useReportCategoriesQuery(queryParams);
  const categories = data?.categories ?? [];
  const totalExpense = categories.reduce(
    (sum, item) => sum + Number(item.expense ?? 0),
    0,
  );

  const displayRange =
    startDate && endDate
      ? `${format(startDate, "dd MMM yyyy")} — ${format(
          endDate,
          "dd MMM yyyy",
        )}`
      : "Select a date range";

  return (
    <ReportShell
      title="Category Breakdown"
      subtitle="Where your expense is going"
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
            Failed to load category breakdown. Please try again.
          </Alert>
        )}

        {isLoading && (
          <Stack spacing={2}>
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} variant="rounded" height={48} />
            ))}
          </Stack>
        )}

        {!isLoading && categories.length === 0 && (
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
            No expense transactions found in this range.
          </Box>
        )}

        {!isLoading && categories.length > 0 && (
          <Stack spacing={2}>
            {categories.map((item, index) => {
              const expenseValue = Number(item.expense ?? 0);
              const ratio = totalExpense
                ? Math.min(expenseValue / totalExpense, 1)
                : 0;
              return (
                <Stack key={item.categoryId ?? index} spacing={1.2}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    justifyContent="space-between"
                  >
                    <Typography sx={{ fontWeight: 600 }}>
                      {item.categoryName}
                    </Typography>
                    <Typography sx={{ fontWeight: 600 }}>
                      {formatMoney(String(expenseValue), currency)}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      height: 10,
                      borderRadius: 999,
                      bgcolor: "rgba(148, 163, 184, 0.3)",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        width: `${ratio * 100}%`,
                        height: "100%",
                        bgcolor: "rgba(59, 130, 246, 0.7)",
                      }}
                    />
                  </Box>
                  {index !== categories.length - 1 && <Divider />}
                </Stack>
              );
            })}
          </Stack>
        )}
      </Stack>
    </ReportShell>
  );
}
