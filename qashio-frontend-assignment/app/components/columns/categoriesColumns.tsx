import { format } from "date-fns";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import SortHeader from "@/app/components/SortHeader";
import type { Category } from "@/app/types/categories";

export const getCategoryColumns = (
  sortModel: GridSortModel,
): GridColDef<Category>[] => [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
    minWidth: 180,
    renderHeader: () => (
      <SortHeader label="Name" field="name" sortModel={sortModel} />
    ),
    valueGetter: (value) => (value ? String(value) : "-"),
  },
  {
    field: "description",
    headerName: "Description",
    flex: 1.4,
    minWidth: 240,
    renderHeader: () => (
      <SortHeader
        label="Description"
        field="description"
        sortModel={sortModel}
      />
    ),
    valueGetter: (value) => (value ? String(value) : "-"),
  },
  {
    field: "createdAt",
    headerName: "Created At",
    width: 160,
    renderHeader: () => (
      <SortHeader label="Created At" field="createdAt" sortModel={sortModel} />
    ),
    valueFormatter: (value) =>
      value ? format(new Date(String(value)), "dd MMM yyyy") : "-",
  },
];
