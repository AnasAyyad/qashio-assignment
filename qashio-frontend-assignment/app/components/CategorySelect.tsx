"use client";

import { Button, ListSubheader, MenuItem, Stack, TextField } from "@mui/material";
import { useMemo, useState } from "react";
import useDebounce from "@/app/hooks/useDebounce";
import { useCategoriesQuery } from "@/app/hooks/useCategories";
import type { CategoryOption, CategorySelectProps } from "@/app/types/ui";

export default function CategorySelect({
  label = "Category",
  value,
  onChange,
  disabled,
  error,
  helperText,
  placeholder = "Select category",
  selectedLabel,
  includeAllOption,
  allLabel = "All",
  size = "medium",
  fullWidth = true,
  minWidth,
  showAction,
  actionLabel = "+ New",
  onAction,
}: CategorySelectProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useCategoriesQuery({
    sortBy: "name",
    sortOrder: "asc",
    page: 1,
    limit: 10,
    searchTerm: debouncedSearch.trim() || undefined,
  });

  const options = useMemo<CategoryOption[]>(() => data?.data ?? [], [data]);
  const isEmpty = options.length === 0;
  const isDisabled = Boolean(
    disabled || (!includeAllOption && isEmpty && !search),
  );
  const resolvedHelperText =
    helperText ??
    (isEmpty && !includeAllOption ? "No categories yet" : undefined);

  const renderValue = (selected: unknown) => {
    if (!selected) {
      if (includeAllOption) {
        return allLabel;
      }
      if (placeholder) {
        return placeholder;
      }
      return isEmpty ? "No categories" : "";
    }
    const match = options.find((option) => option.id === selected);
    return match?.name ?? selectedLabel ?? placeholder;
  };

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      alignItems="flex-end"
    >
      <TextField
        select
        label={label}
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value as string;
          const match = options.find((option) => option.id === nextValue);
          onChange(nextValue, match?.name);
          setSearch("");
        }}
        error={error}
        helperText={resolvedHelperText}
        size={size}
        fullWidth={fullWidth}
        disabled={isDisabled}
        sx={minWidth ? { minWidth } : undefined}
        InputLabelProps={{ shrink: true }}
        SelectProps={{
          displayEmpty: true,
          renderValue,
          MenuProps: {
            autoFocus: false,
            PaperProps: { sx: { width: 320 } },
            disableAutoFocusItem: true,
          },
        }}
      >
        <ListSubheader disableSticky sx={{ bgcolor: "transparent", px: 1.5, pb: 1 }}>
          <TextField
            placeholder="Search categories..."
            size="small"
            fullWidth
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoFocus
            onKeyDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
          />
        </ListSubheader>
        {includeAllOption && <MenuItem value="">{allLabel}</MenuItem>}
        {options.map((category) => (
          <MenuItem key={category.id} value={category.id}>
            {category.name}
          </MenuItem>
        ))}
        {isEmpty && !includeAllOption && (
          <MenuItem disabled>No results</MenuItem>
        )}
      </TextField>
      {showAction && (
        <Button onClick={onAction} sx={{ textTransform: "none" }}>
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
}
