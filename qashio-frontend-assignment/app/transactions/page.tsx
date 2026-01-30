'use client';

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
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DataGrid } from '@mui/x-data-grid';
import { useMemo, useState } from 'react';
import ListPageShell from '@/app/components/ListPageShell';
import TransactionDialog from '@/app/components/TransactionDialog';
import { useTransactionsQuery } from '@/app/hooks/useTransactions';
import type { ApiError } from '@/app/types/api';
import type { Transaction } from '@/app/types/transactions';
import CategorySelect from '@/app/components/CategorySelect';
import { CaretIcon, SearchIcon } from '@/app/components/icons';
import { formatDateParam } from '@/app/utils/date';
import { useTransactionListState } from '@/app/hooks/useTransactionListState';
import { getTransactionColumns } from '@/app/components/columns/transactionsColumns';

export default function TransactionsPage() {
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
    status,
    setStatus,
    minAmount,
    setMinAmount,
    maxAmount,
    setMaxAmount,
    categoryId,
    setCategoryId,
    debouncedSearch,
    debouncedStart,
    debouncedEnd,
    sortBy,
    hasActiveFilters,
    clearFilters,
    clearActiveFilter,
  } = useTransactionListState();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(null);
  const sortOrder = (sortModel[0]?.sort as 'asc' | 'desc') ?? 'desc';

  const { data, isLoading, isError, error } = useTransactionsQuery({
    searchTerm: debouncedSearch.trim() || undefined,
    categoryId: categoryId || undefined,
    status: status || undefined,
    startDate: debouncedStart ? formatDateParam(debouncedStart) : undefined,
    endDate: debouncedEnd ? formatDateParam(debouncedEnd) : undefined,
    minAmount: minAmount || undefined,
    maxAmount: maxAmount || undefined,
    page: paginationModel.page + 1,
    limit: paginationModel.pageSize,
    sortBy,
    sortOrder,
  });

  const transactions = data?.data ?? [];
  const apiError = error as ApiError | undefined;
  const hasData = (data?.meta.total ?? 0) > 0;
  const disableControls = !hasData && !hasActiveFilters && !isLoading;
  const columns = useMemo(() => getTransactionColumns(sortModel), [sortModel]);

  const handleOpenCreate = () => {
    setDialogMode('create');
    setActiveTransaction(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (transaction: Transaction) => {
    setDialogMode('edit');
    setActiveTransaction(transaction);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setActiveTransaction(null);
  };

  const filterKeys = ['date', 'status', 'amount', 'category'] as const;

  return (
    <ListPageShell
      title="Transactions"
      subtitle="Track income and expenses in one place"
      action={
        <Button
          variant="contained"
          onClick={handleOpenCreate}
          sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
        >
          + New Transaction
        </Button>
      }
      filters={
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <TextField
              placeholder="Search..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              fullWidth
              size="small"
              disabled={disableControls}
              sx={{
                maxWidth: { md: 320 },
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'common.white',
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
                    <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1 }}>
                      {key === 'date'
                        ? 'Date'
                        : key === 'status'
                        ? 'Status'
                        : key === 'amount'
                        ? 'Amount'
                        : 'Category'}
                    </Typography>
                    <CaretIcon open={activeFilter === key} />
                  </Stack>
                </ButtonBase>
              ))}
              {hasActiveFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  sx={{ textTransform: 'none' }}
                >
                  Clear filters
                </Button>
              )}
            </Stack>
          </Stack>

          <Collapse in={Boolean(activeFilter)}>
            <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
              {activeFilter === 'date' && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <DatePicker
                    value={startDate}
                    onChange={(value) => setStartDate(value)}
                    disabled={disableControls}
                    slotProps={{
                      textField: {
                        size: 'small',
                        placeholder: 'From',
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            bgcolor: 'transparent',
                            borderRadius: 2,
                            '& fieldset': { border: 'none' },
                            '&:hover fieldset': { border: 'none' },
                            '&.Mui-focused fieldset': { border: 'none' },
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
                        size: 'small',
                        placeholder: 'To',
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            bgcolor: 'transparent',
                            borderRadius: 2,
                            '& fieldset': { border: 'none' },
                            '&:hover fieldset': { border: 'none' },
                            '&.Mui-focused fieldset': { border: 'none' },
                          },
                        },
                      },
                    }}
                  />
                </Stack>
              )}

              {activeFilter === 'status' && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <TextField
                    select
                    size="small"
                    label="Status"
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as typeof status)
                    }
                    sx={{ minWidth: 180 }}
                    disabled={disableControls}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (value) => (value ? String(value) : 'All'),
                    }}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Failed">Failed</MenuItem>
                  </TextField>
                </Stack>
              )}

              {activeFilter === 'amount' && (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <TextField
                    size="small"
                    label="Min amount"
                    value={minAmount}
                    onChange={(event) => setMinAmount(event.target.value)}
                    disabled={disableControls}
                  />
                  <TextField
                    size="small"
                    label="Max amount"
                    value={maxAmount}
                    onChange={(event) => setMaxAmount(event.target.value)}
                    disabled={disableControls}
                  />
                </Stack>
              )}

              {activeFilter === 'category' && (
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

              {activeFilter && (
                <Button
                  size="small"
                  onClick={clearActiveFilter}
                  sx={{ textTransform: 'none' }}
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
            ? apiError?.message.join(', ')
            : apiError?.message ?? 'Failed to load transactions'}
        </Alert>
      )}

      <DataGrid
        autoHeight
        rows={transactions}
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
          if (target?.closest('.MuiDataGrid-checkboxInput')) {
            return;
          }
          handleOpenEdit(params.row as Transaction);
        }}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10, page: 0 },
          },
        }}
        rowHeight={56}
        columnHeaderHeight={44}
        sx={{
          border: 'none',
          '& .MuiDataGrid-columnHeaders': {
            bgcolor: 'rgba(120, 120, 120, 0.08)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 700,
            fontSize: '0.95rem',
          },
          '& .MuiDataGrid-columnSeparator': {
            opacity: 0,
          },
          '& .MuiDataGrid-sortIcon': {
            opacity: 0,
            width: 0,
          },
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid',
            borderColor: 'divider',
            py: 1,
          },
          '& .MuiDataGrid-row:hover': {
            bgcolor: 'rgba(46, 42, 35, 0.04)',
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid',
            borderColor: 'divider',
          },
        }}
        slots={{
          noRowsOverlay: () => (
            <Box sx={{ py: 6, textAlign: 'center', width: '100%' }}>
              <Typography color="text.secondary">
                No transactions found. Create one to get started.
              </Typography>
            </Box>
          ),
        }}
      />

      <TransactionDialog
        open={dialogOpen}
        mode={dialogMode}
        transaction={activeTransaction}
        onClose={handleCloseDialog}
      />
    </ListPageShell>
  );
}
