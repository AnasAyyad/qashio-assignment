'use client';

import { Stack, Typography } from '@mui/material';
import { ChevronIcon } from '@/app/components/icons';
import type { SortHeaderProps } from '@/app/types/ui';

export default function SortHeader({ label, field, sortModel }: SortHeaderProps) {
  const active = sortModel?.[0]?.field === field;
  const direction = active && sortModel?.[0]?.sort === 'asc' ? 'asc' : 'desc';

  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
        {label}
      </Typography>
      <ChevronIcon
        sx={{
          fontSize: 16,
          color: active ? 'text.primary' : 'text.disabled',
          transform: direction === 'asc' ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease',
        }}
      />
    </Stack>
  );
}
