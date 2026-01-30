"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Autocomplete,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { budgetSchema } from "@/app/validators/budgetSchemas";
import {
  useCreateBudgetMutation,
  useUpdateBudgetMutation,
} from "@/app/hooks/useBudgets";
import type { ApiError } from "@/app/types/api";
import CategoryDialog from "@/app/components/CategoryDialog";
import CategorySelect from "@/app/components/CategorySelect";
import { CURRENCIES } from "@/app/utils/currencies";
import type { BudgetDialogProps, BudgetFormValues } from "@/app/types/ui";
import type { BudgetPayload } from "@/app/types/budgets";

export default function BudgetDialog({
  open,
  mode,
  budget,
  onClose,
}: BudgetDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEdit = mode === "edit";
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState<
    string | undefined
  >(budget?.category?.name);

  const {
    control,
    register,
    handleSubmit,
    reset,
    resetField,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormValues>({
    resolver: yupResolver(budgetSchema),
    defaultValues: {
      categoryId: "",
      amount: "",
      currency: "AED",
      period: "monthly",
      startDate: "",
      endDate: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        categoryId: budget?.categoryId ?? "",
        amount: budget?.amount ?? "",
        currency: budget?.currency ?? "AED",
        period: (
          (budget?.period ?? "monthly") as string
        ).toLowerCase() as BudgetFormValues["period"],
        startDate: budget?.startDate ?? "",
        endDate: budget?.endDate ?? "",
      });
      setSelectedCategoryLabel(budget?.category?.name);
      setSubmitError(null);
    }
  }, [open, budget, reset]);

  const periodValue = useWatch({ control, name: "period" });

  useEffect(() => {
    if (periodValue !== "custom") {
      resetField("endDate", { defaultValue: "" });
    }
  }, [periodValue, resetField]);

  const createMutation = useCreateBudgetMutation();
  const updateMutation = useUpdateBudgetMutation();

  const onSubmit = async (values: BudgetFormValues) => {
    setSubmitError(null);

    const payload: BudgetPayload = {
      categoryId: values.categoryId,
      amount: values.amount,
      currency: values.currency.trim().toUpperCase(),
      period: values.period,
      startDate: values.startDate,
      ...(values.period === "custom" ? { endDate: values.endDate } : {}),
    };

    try {
      if (mode === "create") {
        await createMutation.mutateAsync(payload);
      } else if (budget) {
        await updateMutation.mutateAsync({ id: budget.id, payload });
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

  const isBusy =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  const summary = useMemo(() => {
    if (!budget) return null;
    return {
      spent: budget.spent ?? "0",
      remaining: budget.remaining ?? "0",
      isOverBudget: budget.isOverBudget ?? false,
    };
  }, [budget]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>
        {isEdit ? "Budget details" : "New budget"}
      </DialogTitle>
      <DialogContent sx={{ pt: 1, "&&": { pt: 1 } }}>
        <Stack spacing={2.5}>
          {summary && (
            <Box
              sx={{
                bgcolor: summary.isOverBudget
                  ? "rgba(214, 80, 80, 0.12)"
                  : "rgba(48, 156, 92, 0.12)",
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: summary.isOverBudget
                  ? "rgba(214, 80, 80, 0.35)"
                  : "rgba(48, 156, 92, 0.35)",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Remaining
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{
                  color: summary.isOverBudget ? "#b02b2b" : "#1f7a4c",
                  fontWeight: 600,
                }}
              >
                {summary.remaining}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Spent: {summary.spent}
              </Typography>
            </Box>
          )}

          {submitError && <Alert severity="error">{submitError}</Alert>}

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
                showAction
                onAction={() => setCategoryDialogOpen(true)}
                selectedLabel={selectedCategoryLabel}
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

          <Controller
            name="period"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Period"
                value={field.value ?? "monthly"}
                onChange={(event) =>
                  field.onChange(
                    event.target.value as BudgetFormValues["period"],
                  )
                }
                error={Boolean(errors.period)}
                helperText={errors.period?.message}
                fullWidth
              >
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
                <MenuItem value="custom">Custom</MenuItem>
              </TextField>
            )}
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Start date"
                  value={field.value ? new Date(field.value) : null}
                  onChange={(value) =>
                    field.onChange(value ? format(value, "yyyy-MM-dd") : "")
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.startDate),
                      helperText: errors.startDate?.message,
                    },
                  }}
                />
              )}
            />
          </Stack>

          {periodValue === "custom" ? (
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="End date"
                  value={field.value ? new Date(field.value) : null}
                  onChange={(value) =>
                    field.onChange(value ? format(value, "yyyy-MM-dd") : "")
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.endDate),
                      helperText: errors.endDate?.message,
                    },
                  }}
                />
              )}
            />
          ) : (
            <Typography variant="caption" color="text.secondary">
              End date is calculated automatically based on the period.
            </Typography>
          )}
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
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={isBusy}
          sx={{ textTransform: "none" }}
        >
          {isEdit ? "Save changes" : "Create budget"}
        </Button>
      </DialogActions>

      <CategoryDialog
        open={categoryDialogOpen}
        mode="create"
        category={null}
        existingNames={[]}
        onSaved={(category) => {
          setValue("categoryId", category.id, { shouldValidate: true });
          setSelectedCategoryLabel(category.name);
        }}
        onClose={() => setCategoryDialogOpen(false)}
      />
    </Dialog>
  );
}
