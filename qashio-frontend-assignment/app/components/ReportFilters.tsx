"use client";

import {
  Autocomplete,
  Button,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { CURRENCIES } from "@/app/utils/currencies";

type ReportFiltersProps = {
  startDate: Date | null;
  endDate: Date | null;
  currency: string;
  setStartDate: (value: Date | null) => void;
  setEndDate: (value: Date | null) => void;
  setCurrency: (value: string) => void;
  onPreset: (preset: "thisMonth" | "lastMonth" | "ytd") => void;
};

export default function ReportFilters({
  startDate,
  endDate,
  currency,
  setStartDate,
  setEndDate,
  setCurrency,
  onPreset,
}: ReportFiltersProps) {
  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "stretch", md: "center" }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          flexWrap="wrap"
        >
          <Button
            size="small"
            variant="outlined"
            onClick={() => onPreset("thisMonth")}
            sx={{ textTransform: "none", borderRadius: 999, px: 2 }}
          >
            This month
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => onPreset("lastMonth")}
            sx={{ textTransform: "none", borderRadius: 999, px: 2 }}
          >
            Last month
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => onPreset("ytd")}
            sx={{ textTransform: "none", borderRadius: 999, px: 2 }}
          >
            YTD
          </Button>
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <DatePicker
          label="From"
          value={startDate}
          onChange={(value) => setStartDate(value)}
          slotProps={{
            textField: {
              size: "small",
              fullWidth: true,
              sx: {
                "& .MuiOutlinedInput-root": {
                  bgcolor: "transparent",
                  borderRadius: 2,
                },
              },
            },
          }}
        />
        <DatePicker
          label="To"
          value={endDate}
          onChange={(value) => setEndDate(value)}
          slotProps={{
            textField: {
              size: "small",
              fullWidth: true,
              sx: {
                "& .MuiOutlinedInput-root": {
                  bgcolor: "transparent",
                  borderRadius: 2,
                },
              },
            },
          }}
        />

        <Autocomplete
          options={CURRENCIES}
          value={currency || "AED"}
          onChange={(_, v) => setCurrency(v ?? "AED")}
          isOptionEqualToValue={(opt, val) => opt === val}
          disablePortal
          sx={{ minWidth: 180 }}
          ListboxProps={{ style: { maxHeight: 260 } }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              label="Currency"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <>
                    <InputAdornment position="start">¤</InputAdornment>
                    {params.InputProps.startAdornment}
                  </>
                ),
              }}
            />
          )}
        />
      </Stack>
    </Stack>
  );
}
