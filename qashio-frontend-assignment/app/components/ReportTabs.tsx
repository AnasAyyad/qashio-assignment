"use client";

import { Button, Stack } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";

const REPORT_TABS = [
  { label: "Summary", href: "/reports/summary" },
  { label: "Categories", href: "/reports/categories" },
  { label: "Trends", href: "/reports/trends" },
];

export default function ReportTabs() {
  const pathname = usePathname();
  return (
    <Stack direction="row" spacing={1.5} flexWrap="wrap">
      {REPORT_TABS.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Button
            key={tab.href}
            component={Link}
            href={tab.href}
            variant={isActive ? "contained" : "outlined"}
            color={isActive ? "primary" : "inherit"}
            size="small"
            sx={{
              textTransform: "none",
              borderRadius: 999,
              px: 2,
              borderColor: "divider",
              bgcolor: isActive ? "primary.main" : "transparent",
              color: isActive ? "common.white" : "text.primary",
            }}
          >
            {tab.label}
          </Button>
        );
      })}
    </Stack>
  );
}
