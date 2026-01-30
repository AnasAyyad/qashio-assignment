"use client";

import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Collapse,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DataGrid } from "@mui/x-data-grid";
import { useMemo, useState } from "react";
import ListPageShell from "@/app/components/ListPageShell";
import BudgetDialog from "@/app/components/BudgetDialog";
import CategorySelect from "@/app/components/CategorySelect";
import { useBudgetsQuery } from "@/app/hooks/useBudgets";
import type { Budget } from "@/app/types/budgets";
import type { ApiError } from "@/app/types/api";
import { CaretIcon, SearchIcon } from "@/app/components/icons";
import { formatDateParam } from "@/app/utils/date";
import { useBudgetListState } from "@/app/hooks/useBudgetListState";
import { getBudgetColumns } from "@/app/components/columns/budgetsColumns";
import {
  useBudgetAlertsQuery,
  useMarkBudgetAlertReadMutation,
} from "@/app/hooks/useBudgetAlerts";

export default function BudgetsPage() {
  const {
    sortModel,
    setSortModel,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    activeFilter,
    setActiveFilter,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    categoryId,
    setCategoryId,
    period,
    setPeriod,
    budgetStatus,
    setBudgetStatus,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
    clearActiveFilter,
  } = useBudgetListState();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [activeBudget, setActiveBudget] = useState<Budget | null>(null);
  const sortOrder = (sortModel[0]?.sort as "asc" | "desc") ?? "desc";

  const { data, isLoading, isError, error } = useBudgetsQuery({
    sortBy,
    sortOrder,
    searchTerm: debouncedSearch.trim() || undefined,
    startDate: debouncedStart ? formatDateParam(debouncedStart) : undefined,
    endDate: debouncedEnd ? formatDateParam(debouncedEnd) : undefined,
    categoryId: categoryId || undefined,
    period: period || undefined,
    overBudget: budgetStatus || undefined,
    page: paginationModel.page + 1,
    limit: paginationModel.pageSize,
  });

  const budgets = data?.data ?? [];
  const apiError = error as ApiError | undefined;
  const hasData = (data?.meta.total ?? 0) > 0;
  const disableControls = !hasData && !hasActiveFilters && !isLoading;
  const { data: unreadAlerts = [] } = useBudgetAlertsQuery({ status: "unread" });
  const markReadMutation = useMarkBudgetAlertReadMutation();
  const alertsByBudgetId = useMemo(
    () => new Map(unreadAlerts.map((alert) => [alert.budgetId, alert])),
    [unreadAlerts],
  );
  const alertBudgetIds = useMemo(
    () => new Set(unreadAlerts.map((alert) => alert.budgetId)),
    [unreadAlerts],
  );
  const columns = useMemo(
    () => getBudgetColumns(sortModel, { alertBudgetIds }),
    [sortModel, alertBudgetIds],
  );

  const handleOpenCreate = () => {
    setDialogMode("create");
    setActiveBudget(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (budget: Budget) => {
    setDialogMode("edit");
    setActiveBudget(budget);
    setDialogOpen(true);
    const alert = alertsByBudgetId.get(budget.id);
    if (alert) {
      markReadMutation.mutate(alert.id);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setActiveBudget(null);
  };

  const filterKeys = ["date", "category", "period", "budget"] as const;

  return (
    <ListPageShell
      title="Budgets"
      subtitle="Plan spending across categories and time"
      action={
        <Button
          variant="contained"
          onClick={handleOpenCreate}
          sx={{ textTransform: "none", borderRadius: 2, px: 3 }}
        >
          + New Budget
        </Button>
      }
      filters={
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
          >
            <TextField
              placeholder="Search budgets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              fullWidth
              size="small"
              disabled={disableControls}
              sx={{
                maxWidth: { md: 320 },
                "& .MuiOutlinedInput-root": {
                  bgcolor: "common.white",
                  borderRadius: 2,
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              flexWrap="wrap"
              sx={{ rowGap: 1 }}
            >
              {filterKeys.map((key) => (
                <ButtonBase
                  key={key}
                  disabled={disableControls}
                  onClick={() =>
                    setActiveFilter((prev) => (prev === key ? null : key))
                  }
                  sx={{ borderRadius: 2, px: 1, py: 0, height: 40 }}
                >
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 700, lineHeight: 1 }}
                    >
                      {key === "date"
                        ? "Date"
                        : key === "category"
                        ? "Category"
                        : key === "period"
                        ? "Period"
                        : "Budget"}
                    </Typography>
                    <CaretIcon open={activeFilter === key} />
                  </Stack>
                </ButtonBase>
              ))}
              {hasActiveFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  sx={{ textTransform: "none" }}
                >
                  Clear filters
                </Button>
              )}
            </Stack>
          </Stack>

          <Collapse in={Boolean(activeFilter)}>
            <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 2 }}>
              {activeFilter === "date" && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <DatePicker
                    value={startDate}
                    onChange={(value) => setStartDate(value)}
                    disabled={disableControls}
                    slotProps={{
                      textField: {
                        size: "small",
                        placeholder: "From",
                        sx: {
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "transparent",
                            borderRadius: 2,
                            "& fieldset": { border: "none" },
                            "&:hover fieldset": { border: "none" },
                            "&.Mui-focused fieldset": { border: "none" },
                          },
                        },
                      },
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    –
                  </Typography>
                  <DatePicker
                    value={endDate}
                    onChange={(value) => setEndDate(value)}
                    disabled={disableControls}
                    slotProps={{
                      textField: {
                        size: "small",
                        placeholder: "To",
                        sx: {
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "transparent",
                            borderRadius: 2,
                            "& fieldset": { border: "none" },
                            "&:hover fieldset": { border: "none" },
                            "&.Mui-focused fieldset": { border: "none" },
                          },
                        },
                      },
                    }}
                  />
                </Stack>
              )}

              {activeFilter === "category" && (
                <CategorySelect
                  label="Category"
                  value={categoryId}
                  onChange={(value) => setCategoryId(value)}
                  includeAllOption
                  size="small"
                  minWidth={220}
                  disabled={disableControls}
                />
              )}

              {activeFilter === "period" && (
                <TextField
                  select
                  size="small"
                  label="Period"
                  value={period}
                  onChange={(event) =>
                    setPeriod(event.target.value as typeof period)
                  }
                  sx={{ minWidth: 200 }}
                  disabled={disableControls}
                  InputLabelProps={{ shrink: true }}
                  SelectProps={{
                    displayEmpty: true,
                    renderValue: (value) => (value ? String(value) : "All"),
                  }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="yearly">Yearly</MenuItem>
                  <MenuItem value="custom">Custom</MenuItem>
                </TextField>
              )}

              {activeFilter === "budget" && (
                <TextField
                  select
                  size="small"
                  label="Budget"
                  value={budgetStatus}
                  onChange={(event) =>
                    setBudgetStatus(event.target.value as typeof budgetStatus)
                  }
                  sx={{ minWidth: 200 }}
                  disabled={disableControls}
                  InputLabelProps={{ shrink: true }}
                  SelectProps={{
                    displayEmpty: true,
                    renderValue: (value) => {
                      if (!value) return "All";
                      return value === "over" ? "Over budget" : "On track";
                    },
                  }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="over">Over budget</MenuItem>
                  <MenuItem value="normal">On track</MenuItem>
                </TextField>
              )}

              {activeFilter && (
                <Button
                  size="small"
                  onClick={clearActiveFilter}
                  sx={{ textTransform: "none" }}
                >
                  Clear
                </Button>
              )}
            </Box>
          </Collapse>
        </Stack>
      }
    >
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {Array.isArray(apiError?.message)
            ? apiError?.message.join(", ")
            : (apiError?.message ?? "Failed to load budgets")}
        </Alert>
      )}

      <DataGrid
        autoHeight
        rows={budgets}
        columns={columns}
        getRowId={(row) => row.id}
        checkboxSelection
        disableRowSelectionOnClick
        disableColumnMenu
        loading={isLoading}
        sortingMode="server"
        sortModel={sortModel}
        onSortModelChange={(model) => setSortModel(model)}
        disableColumnSorting={disableControls}
        onRowClick={(params, event) => {
          const target = event.target as HTMLElement | null;
          if (target?.closest(".MuiDataGrid-checkboxInput")) {
            return;
          }
          handleOpenEdit(params.row as Budget);
        }}
        pagination
        paginationMode="server"
        pageSizeOptions={[10]}
        rowCount={data?.meta.total ?? 0}
        paginationModel={paginationModel}
        onPaginationModelChange={(model) => setPaginationModel(model)}
        rowHeight={56}
        columnHeaderHeight={44}
        sx={{
          border: "none",
          "& .MuiDataGrid-columnHeaders": {
            bgcolor: "rgba(120, 120, 120, 0.08)",
            borderBottom: "1px solid",
            borderColor: "divider",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 700,
            fontSize: "0.95rem",
          },
          "& .MuiDataGrid-columnSeparator": {
            opacity: 0,
          },
          "& .MuiDataGrid-sortIcon": {
            opacity: 0,
            width: 0,
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "1px solid",
            borderColor: "divider",
            py: 1,
          },
          "& .MuiDataGrid-row:hover": {
            bgcolor: "rgba(46, 42, 35, 0.04)",
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid",
            borderColor: "divider",
          },
        }}
        slots={{
          noRowsOverlay: () => (
            <Box sx={{ py: 6, textAlign: "center", width: "100%" }}>
              <Typography color="text.secondary">
                No budgets found. Create one to get started.
              </Typography>
            </Box>
          ),
        }}
      />

      <BudgetDialog
        open={dialogOpen}
        mode={dialogMode}
        budget={activeBudget}
        onClose={handleCloseDialog}
      />
    </ListPageShell>
  );
}
