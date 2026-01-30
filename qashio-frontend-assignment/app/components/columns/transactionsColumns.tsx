import { Chip } from "@mui/material";
import { format } from "date-fns";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import SortHeader from "@/app/components/SortHeader";
import type { Transaction } from "@/app/types/transactions";
import { formatMoney } from "@/app/utils/format";

export const getTransactionColumns = (
  sortModel: GridSortModel,
): GridColDef<Transaction>[] => [
  {
    field: "date",
    headerName: "Date",
    width: 140,
    sortable: true,
    renderHeader: () => (
      <SortHeader label="Date" field="date" sortModel={sortModel} />
    ),
    valueFormatter: (value) =>
      value ? format(new Date(String(value)), "dd MMM yyyy") : "-",
  },
  {
    field: "reference",
    headerName: "Reference",
    flex: 1,
    minWidth: 180,
    sortable: false,
    valueGetter: (value) => value ?? "-",
  },
  {
    field: "counterparty",
    headerName: "Counterparty",
    flex: 1,
    minWidth: 180,
    sortable: false,
    valueGetter: (value) => value ?? "-",
  },
  {
    field: "amount",
    headerName: "Amount",
    width: 150,
    sortable: true,
    renderHeader: () => (
      <SortHeader label="Amount" field="amount" sortModel={sortModel} />
    ),
    valueFormatter: (value, row) => formatMoney(String(value ?? ""), row.currency),
  },
  {
    field: "status",
    headerName: "Status",
    width: 130,
    sortable: true,
    renderHeader: () => (
      <SortHeader label="Status" field="status" sortModel={sortModel} />
    ),
    renderCell: (params) => {
      const value = params.value as Transaction["status"];
      const label =
        value === "Completed" ? "Completed" : value === "Failed" ? "Failed" : "Pending";
      const styles =
        value === "Completed"
          ? { bg: "rgba(48, 156, 92, 0.15)", color: "#1f7a4c" }
          : value === "Failed"
          ? { bg: "rgba(158, 158, 158, 0.2)", color: "#6b6b6b" }
          : { bg: "rgba(234, 179, 8, 0.18)", color: "#9a6b00" };

      return (
        <Chip
          sx={{
            bgcolor: styles.bg,
            color: styles.color,
            fontWeight: 600,
            height: 26,
            borderRadius: 999,
            px: 1,
            "& .MuiChip-label": {
              px: 1,
              fontSize: "0.75rem",
              letterSpacing: 0.2,
            },
          }}
          label={label}
          size="small"
        />
      );
    },
  },
];
