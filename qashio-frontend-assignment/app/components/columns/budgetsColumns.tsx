import { Box } from "@mui/material";
import { format } from "date-fns";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import SortHeader from "@/app/components/SortHeader";
import type { Budget } from "@/app/types/budgets";
import { formatMoney } from "@/app/utils/format";

export const getBudgetColumns = (
  sortModel: GridSortModel,
  options?: { alertBudgetIds?: Set<string> },
): GridColDef<Budget>[] => [
  {
    field: "category",
    headerName: "Category",
    flex: 1,
    minWidth: 180,
    renderHeader: () => (
      <SortHeader label="Category" field="category" sortModel={sortModel} />
    ),
    renderCell: (params) => {
      const showAlert = options?.alertBudgetIds?.has(params.row.id);
      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {showAlert && (
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "error.main",
              }}
            />
          )}
          <Box component="span">{params.value ?? "-"}</Box>
        </Box>
      );
    },
    valueGetter: (_value, row) => row.category?.name ?? "-",
    sortable: true,
  },
  {
    field: "period",
    headerName: "Period",
    width: 120,
    renderHeader: () => (
      <SortHeader label="Period" field="period" sortModel={sortModel} />
    ),
    sortable: true,
    valueFormatter: (value) =>
      value
        ? String(value).charAt(0).toUpperCase() + String(value).slice(1)
        : "-",
  },
  {
    field: "amount",
    headerName: "Amount",
    width: 160,
    renderHeader: () => (
      <SortHeader label="Amount" field="amount" sortModel={sortModel} />
    ),
    sortable: true,
    valueFormatter: (value, row) =>
      formatMoney(String(value ?? ""), row.currency),
  },
  {
    field: "remaining",
    headerName: "Remaining",
    width: 160,
    renderHeader: () => (
      <SortHeader label="Remaining" field="remaining" sortModel={sortModel} />
    ),
    sortable: true,
    renderCell: (params) => (
      <Box
        component="span"
        sx={{ color: params.row.isOverBudget ? "error.main" : "text.primary" }}
      >
        {formatMoney(String(params.value ?? "0"), params.row.currency)}
      </Box>
    ),
  },
  {
    field: "startDate",
    headerName: "Date",
    width: 200,
    renderHeader: () => (
      <SortHeader label="Date" field="startDate" sortModel={sortModel} />
    ),
    valueGetter: (_value, row) =>
      `${format(new Date(row.startDate), "dd MMM yyyy")} - ${format(
        new Date(row.endDate),
        "dd MMM yyyy",
      )}`,
    sortable: true,
  },
];
