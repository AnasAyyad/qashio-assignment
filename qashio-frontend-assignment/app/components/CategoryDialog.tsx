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
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { categorySchema } from "@/app/validators/categorySchemas";
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from "@/app/hooks/useCategories";
import type { ApiError } from "@/app/types/api";
import { hasCompletedTransactions } from "@/lib/categories";
import type { Category, CategoryPayload } from "@/app/types/categories";

import type { CategoryDialogProps } from "@/app/types/ui";

export default function CategoryDialog({
  open,
  mode,
  category,
  existingNames,
  onClose,
  onSaved,
}: CategoryDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEdit = mode === "edit";

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryPayload>({
    resolver: yupResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: category?.name ?? "",
        description: category?.description ?? "",
      });
      setSubmitError(null);
    }
  }, [open, category, reset]);

  const { data: locked, isLoading: checkingLock } = useQuery({
    queryKey: ["categories", category?.id, "lock"],
    queryFn: () => hasCompletedTransactions(category!.id),
    enabled: open && isEdit && Boolean(category?.id),
  });

  const isLocked = Boolean(isEdit && locked);
  const statusBg = checkingLock
    ? "rgba(94, 94, 94, 0.12)"
    : isLocked
      ? "rgba(214, 80, 80, 0.12)"
      : "rgba(48, 156, 92, 0.12)";
  const statusBorder = checkingLock
    ? "rgba(94, 94, 94, 0.35)"
    : isLocked
      ? "rgba(214, 80, 80, 0.35)"
      : "rgba(48, 156, 92, 0.35)";
  const statusText = checkingLock
    ? "#4a4a4a"
    : isLocked
      ? "#b02b2b"
      : "#1f7a4c";

  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();

  const cleanedExistingNames = useMemo(
    () => existingNames.map((name) => name.trim().toLowerCase()),
    [existingNames],
  );

  const onSubmit = async (values: CategoryPayload) => {
    setSubmitError(null);

    const normalizedName = values.name.trim().toLowerCase();
    const currentName = category?.name?.trim().toLowerCase();

    const isDuplicate = cleanedExistingNames.some((name) => {
      if (isEdit && name === currentName) {
        return false;
      }
      return name === normalizedName;
    });

    if (isDuplicate) {
      setError("name", { message: "Category name already exists" });
      return;
    }

    const payload: CategoryPayload = {
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
    };

    try {
      if (mode === "create") {
        const created = await createMutation.mutateAsync(payload);
        onSaved?.(created as Category);
      } else if (category) {
        const updated = await updateMutation.mutateAsync({
          id: category.id,
          payload,
        });
        onSaved?.(updated as Category);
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

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>
        {isEdit ? "Category details" : "New category"}
      </DialogTitle>
      <DialogContent sx={{ pt: 1, "&&": { pt: 1 } }}>
        <Stack spacing={2.5}>
          {isEdit && category && (
            <Box
              sx={{
                bgcolor: statusBg,
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: statusBorder,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{ color: statusText, fontWeight: 600 }}
              >
                {checkingLock
                  ? "Checking..."
                  : isLocked
                    ? "Locked"
                    : "Unlocked"}
              </Typography>
            </Box>
          )}

          {submitError && <Alert severity="error">{submitError}</Alert>}

          <TextField
            label="Category name"
            placeholder="e.g. Office supplies"
            {...register("name")}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            fullWidth
            disabled={checkingLock}
            InputProps={{ readOnly: isLocked }}
          />

          <TextField
            label="Description"
            placeholder="Optional note"
            {...register("description")}
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
            fullWidth
            multiline
            minRows={3}
            disabled={checkingLock}
            InputProps={{ readOnly: isLocked }}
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
        {!isLocked && (
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={isBusy || checkingLock}
            sx={{ textTransform: "none" }}
          >
            {isEdit ? "Save changes" : "Create category"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
