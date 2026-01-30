"use client";

import {
  Box,
  Button,
  ButtonBase,
  Collapse,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  Alert,
} from "@mui/material";
import { useMemo, useState } from "react";
import CategoryDialog from "@/app/components/CategoryDialog";
import { useCategoriesQuery } from "@/app/hooks/useCategories";
import type { Category } from "@/app/types/categories";
import type { ApiError } from "@/app/types/api";
import ListPageShell from "@/app/components/ListPageShell";
import { DataGrid } from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { CaretIcon, SearchIcon } from "@/app/components/icons";
import { formatDateParam } from "@/app/utils/date";
import { useCategoryListState } from "@/app/hooks/useCategoryListState";
import { getCategoryColumns } from "@/app/components/columns/categoriesColumns";

export default function CategoriesPage() {
  const {
    sortModel,
    setSortModel,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    showDateFilters,
    setShowDateFilters,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
  } = useCategoryListState();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const sortOrder = (sortModel[0]?.sort as "asc" | "desc") ?? "asc";

  const { data, isLoading, isError, error } = useCategoriesQuery({
    sortBy,
    sortOrder,
    searchTerm: debouncedSearch.trim() || undefined,
    startDate: debouncedStart ? formatDateParam(debouncedStart) : undefined,
    endDate: debouncedEnd ? formatDateParam(debouncedEnd) : undefined,
    page: paginationModel.page + 1,
    limit: paginationModel.pageSize,
  });
  const categories = data?.data ?? [];
  const columns = useMemo(() => getCategoryColumns(sortModel), [sortModel]);

  const handleOpenCreate = () => {
    setDialogMode("create");
    setActiveCategory(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setDialogMode("edit");
    setActiveCategory(category);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setActiveCategory(null);
  };

  const apiError = error as ApiError | undefined;
  const hasData = (data?.meta.total ?? 0) > 0;
  const disableControls = !hasData && !hasActiveFilters && !isLoading;

  return (
    <ListPageShell
      title="Categories"
      subtitle="Manage category labels used across your transactions"
      action={
        <Button
          variant="contained"
          onClick={handleOpenCreate}
          sx={{ textTransform: "none", borderRadius: 2, px: 3 }}
        >
          + New Category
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
              placeholder="Search categories..."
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
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ minHeight: 40 }}>
                <Box sx={{ display: "flex", alignItems: "center", height: 40 }}>
                  <ButtonBase
                    onClick={() => setShowDateFilters((prev) => !prev)}
                    disabled={disableControls}
                    sx={{ borderRadius: 2, px: 1, py: 0, height: 40 }}
                  >
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, lineHeight: 1 }}
                      >
                        Date
                      </Typography>
                      <CaretIcon open={showDateFilters} />
                    </Stack>
                  </ButtonBase>
                </Box>
              </Box>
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

          <Collapse in={showDateFilters}>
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
                        "& fieldset": {
                          border: "none",
                        },
                        "&:hover fieldset": {
                          border: "none",
                        },
                        "&.Mui-focused fieldset": {
                          border: "none",
                        },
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
                        "& fieldset": {
                          border: "none",
                        },
                        "&:hover fieldset": {
                          border: "none",
                        },
                        "&.Mui-focused fieldset": {
                          border: "none",
                        },
                      },
                    },
                  },
                }}
              />
              {(startDate || endDate) && (
                <Button
                  size="small"
                  onClick={() => {
                    setStartDate(null);
                    setEndDate(null);
                  }}
                  sx={{ textTransform: "none" }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Collapse>
        </Stack>
      }
    >
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {Array.isArray(apiError?.message)
            ? apiError?.message.join(", ")
            : (apiError?.message ?? "Failed to load categories")}
        </Alert>
      )}

      <DataGrid
        autoHeight
        rows={categories}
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
        pagination
        paginationMode="server"
        pageSizeOptions={[10]}
        rowCount={data?.meta.total ?? 0}
        paginationModel={paginationModel}
        onPaginationModelChange={(model) => setPaginationModel(model)}
        onRowClick={(params, event) => {
          const target = event.target as HTMLElement | null;
          if (target?.closest(".MuiDataGrid-checkboxInput")) {
            return;
          }
          handleOpenEdit(params.row as Category);
        }}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10, page: 0 },
          },
        }}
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
                No categories found. Create one to get started.
              </Typography>
            </Box>
          ),
        }}
      />

      <CategoryDialog
        open={dialogOpen}
        mode={dialogMode}
        category={activeCategory}
        existingNames={categories.map((item) => item.name)}
        onClose={handleCloseDialog}
      />
    </ListPageShell>
  );
}
