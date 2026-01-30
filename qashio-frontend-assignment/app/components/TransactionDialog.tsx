"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Autocomplete,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { transactionSchema } from "@/app/validators/transactionSchemas";
import {
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
} from "@/app/hooks/useTransactions";
import type { ApiError } from "@/app/types/api";
import CategoryDialog from "@/app/components/CategoryDialog";
import CategorySelect from "@/app/components/CategorySelect";
import { CURRENCIES } from "@/app/utils/currencies";
import type {
  TransactionDialogProps,
  TransactionFormValues,
} from "@/app/types/ui";
import type { TransactionPayload } from "@/app/types/transactions";

const CREATE_DEFAULTS: TransactionFormValues = {
  date: "",
  amount: "",
  currency: "AED",
  type: "expense",
  status: "Completed",
  categoryId: "",
  reference: "",
  counterparty: "",
  narration: "",
};

export default function TransactionDialog({
  open,
  mode,
  transaction,
  onClose,
}: TransactionDialogProps) {
  const isEdit = mode === "edit";

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState<
    string | undefined
  >(undefined);

  const statusLocked =
    isEdit &&
    (transaction?.status === "Completed" || transaction?.status === "Failed");

  const statusOptions = useMemo(() => {
    if (!isEdit) return ["Completed", "Pending"] as const;
    if (statusLocked) return [transaction?.status ?? "Completed"] as const;
    return ["Pending", "Completed", "Failed"] as const;
  }, [isEdit, statusLocked, transaction?.status]);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: yupResolver(transactionSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  useEffect(() => {
    if (!open) return;

    setSubmitError(null);

    if (mode === "create") {
      reset(CREATE_DEFAULTS);
      setSelectedCategoryLabel(undefined);
      return;
    }

    if (transaction) {
      reset({
        date: transaction.date ? transaction.date.slice(0, 10) : "",
        amount: transaction.amount ?? "",
        currency: transaction.currency ?? "AED",
        type: transaction.type ?? "expense",
        status: transaction.status ?? "Completed",
        categoryId: transaction.categoryId ?? "",
        reference: transaction.reference ?? "",
        counterparty: transaction.counterparty ?? "",
        narration: transaction.narration ?? "",
      });

      setSelectedCategoryLabel(transaction.category?.name);
    }
  }, [open, mode, transaction?.id, reset]);

  const createMutation = useCreateTransactionMutation();
  const updateMutation = useUpdateTransactionMutation();

  const isBusy =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (values: TransactionFormValues) => {
    setSubmitError(null);

    const payload: TransactionPayload = {
      ...values,
      currency: values.currency.trim().toUpperCase(),
    };

    if (statusLocked) {
      delete (payload as any).status;
    }

    try {
      if (mode === "create") {
        await createMutation.mutateAsync(payload);
      } else if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, payload });
      }
      onClose();
    } catch (err) {
      const apiError = err as ApiError | undefined;
      setSubmitError(
        Array.isArray(apiError?.message)
          ? apiError?.message.join(", ")
          : (apiError?.message ?? "Something went wrong"),
      );
    }
  };

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="sm"
      disableEnforceFocus
      onClose={(e, reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        {isEdit ? "Transaction details" : "New transaction"}
      </DialogTitle>

      <DialogContent sx={{ pt: 1, "&&": { pt: 1 } }}>
        <Stack spacing={2.5}>
          {submitError && <Alert severity="error">{submitError}</Alert>}

          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="Date"
                value={field.value ? new Date(field.value) : null}
                onChange={(value) =>
                  field.onChange(value ? format(value, "yyyy-MM-dd") : "")
                }
                disabled={statusLocked}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: Boolean(errors.date),
                    helperText: errors.date?.message,
                  },
                }}
              />
            )}
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Amount"
              {...register("amount")}
              error={Boolean(errors.amount)}
              helperText={errors.amount?.message}
              fullWidth
              disabled={statusLocked}
            />

            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  options={CURRENCIES}
                  value={field.value ? field.value : "AED"}
                  onChange={(_, v) => field.onChange(v ?? "AED")}
                  isOptionEqualToValue={(opt, val) => opt === val}
                  disabled={statusLocked}
                  disableClearable={statusLocked}
                  openOnFocus={!statusLocked}
                  readOnly={statusLocked}
                  disablePortal
                  ListboxProps={{ style: { maxHeight: 260 } }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Currency"
                      error={Boolean(errors.currency)}
                      helperText={errors.currency?.message}
                      fullWidth
                    />
                  )}
                />
              )}
            />
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Type"
                  name={field.name}
                  value={field.value ?? "expense"}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  error={Boolean(errors.type)}
                  helperText={errors.type?.message}
                  fullWidth
                  disabled={statusLocked}
                >
                  <MenuItem value="expense">Expense</MenuItem>
                  <MenuItem value="income">Income</MenuItem>
                </TextField>
              )}
            />

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField
                  key={`${mode}-${transaction?.id ?? "new"}-${String(statusLocked)}`}
                  select
                  label="Status"
                  name={field.name}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  error={Boolean(errors.status)}
                  helperText={errors.status?.message}
                  fullWidth
                  disabled={statusLocked}
                  SelectProps={{
                    MenuProps: { disablePortal: false },
                  }}
                >
                  {statusOptions.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Stack>

          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <CategorySelect
                label="Category"
                value={field.value ?? ""}
                onChange={(value, label) => {
                  field.onChange(value);
                  setSelectedCategoryLabel(label);
                }}
                error={Boolean(errors.categoryId)}
                helperText={errors.categoryId?.message}
                disabled={statusLocked}
                showAction={!statusLocked}
                onAction={() => setCategoryDialogOpen(true)}
                selectedLabel={selectedCategoryLabel}
              />
            )}
          />

          <TextField
            label="Reference"
            {...register("reference")}
            error={Boolean(errors.reference)}
            helperText={errors.reference?.message}
            fullWidth
            disabled={statusLocked}
          />

          <TextField
            label="Counterparty"
            {...register("counterparty")}
            error={Boolean(errors.counterparty)}
            helperText={errors.counterparty?.message}
            fullWidth
            disabled={statusLocked}
          />

          <TextField
            label="Narration"
            {...register("narration")}
            error={Boolean(errors.narration)}
            helperText={errors.narration?.message}
            fullWidth
            multiline
            minRows={3}
            disabled={statusLocked}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={onClose}
          color="inherit"
          sx={{ textTransform: "none" }}
        >
          Cancel
        </Button>

        {!statusLocked && (
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={isBusy}
            sx={{ textTransform: "none" }}
          >
            {isEdit ? "Save changes" : "Create transaction"}
          </Button>
        )}
      </DialogActions>

      <CategoryDialog
        open={categoryDialogOpen}
        mode="create"
        category={null}
        existingNames={[]}
        onSaved={(category) => {
          setValue("categoryId", category.id, { shouldValidate: true });
          setSelectedCategoryLabel(category.name);
          setCategoryDialogOpen(false);
        }}
        onClose={() => setCategoryDialogOpen(false)}
      />
    </Dialog>
  );
}
