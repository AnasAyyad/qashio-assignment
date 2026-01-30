"use client";

import {
  AppBar,
  Badge,
  Box,
  Button,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { logout } from "@/lib/auth";
import { useAuthStore } from "@/app/hooks/useAuthStore";
import { useBudgetAlertsQuery } from "@/app/hooks/useBudgetAlerts";
import {
  BudgetsIcon,
  CategoriesIcon,
  MenuIcon,
  ReportsIcon,
  TransactionsIcon,
} from "@/app/components/icons";
import type { DashboardLayoutProps, NavItem } from "@/app/types/ui";

const NAV_ITEMS: NavItem[] = [
  { label: "Transactions", href: "/transactions", icon: "transactions" },
  { label: "Categories", href: "/categories", icon: "categories" },
  { label: "Budgets", href: "/budgets", icon: "budgets" },
  { label: "Reports", href: "/reports", icon: "reports" },
];

const NAV_ICONS = {
  transactions: TransactionsIcon,
  categories: CategoriesIcon,
  budgets: BudgetsIcon,
  reports: ReportsIcon,
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const clearUser = useAuthStore((state) => state.clearUser);
  const setAuthChecked = useAuthStore((state) => state.setAuthChecked);
  const user = useAuthStore((state) => state.user);
  const authChecked = useAuthStore((state) => state.authChecked);
  const isMobile = useMediaQuery("(max-width:1024px)");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: unreadAlerts = [] } = useBudgetAlertsQuery({
    status: "unread",
    enabled: Boolean(user) && authChecked,
  });
  const unreadAlertsCount = unreadAlerts.length;

  const activeHref = useMemo(() => {
    const match = NAV_ITEMS.find((item) => pathname.startsWith(item.href));
    return match?.href ?? "";
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      clearUser();
      setAuthChecked(true);
      if (typeof window !== "undefined") {
        window.location.assign("/login");
      }
    }
  };

  const SidebarContent = (
    <Box
      sx={{
        width: { xs: 260, md: "auto" },
        borderRight: { md: "1px solid" },
        borderBottom: { xs: "1px solid", md: "none" },
        borderColor: "divider",
        bgcolor: "#f2eadf",
        backgroundImage:
          "linear-gradient(180deg, rgba(250,247,241,0.9) 0%, rgba(242,234,223,0.96) 100%)",
        px: { xs: 2, md: 3 },
        py: { xs: 2, md: 3 },
        display: "flex",
        flexDirection: "column",
        gap: 3,
        minHeight: { xs: "100%", md: "100vh" },
      }}
    >
      <Stack spacing={1}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {user?.fullName ?? user?.email ?? "Company"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Finance workspace
        </Typography>
      </Stack>

      <Stack
        spacing={1}
        direction={{ xs: "column", md: "column" }}
        sx={{
          flexGrow: 1,
          flexWrap: "nowrap",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeHref === item.href;
          const Icon = NAV_ICONS[item.icon];
          const showAlertBadge =
            item.href === "/budgets" && unreadAlertsCount > 0;
          return (
            <Button
              key={item.href}
              component={Link}
              href={item.href}
              variant={isActive ? "contained" : "text"}
              color={isActive ? "primary" : "inherit"}
              onClick={() => {
                if (isMobile) {
                  setDrawerOpen(false);
                }
              }}
              sx={{
                justifyContent: "flex-start",
                textTransform: "none",
                fontWeight: 600,
                borderRadius: 2,
                px: 2,
                bgcolor: isActive ? "primary.main" : "transparent",
                color: isActive ? "common.white" : "text.primary",
                "&:hover": {
                  bgcolor: isActive
                    ? "primary.dark"
                    : "rgba(46, 42, 35, 0.08)",
                },
              }}
              >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  mr: 1,
                  color: isActive ? "common.white" : "text.secondary",
                }}
              >
                <Badge
                  color="error"
                  badgeContent={unreadAlertsCount}
                  max={99}
                  overlap="circular"
                  invisible={!showAlertBadge}
                >
                  <Icon />
                </Badge>
              </Box>
              {item.label}
            </Button>
          );
        })}
      </Stack>

      <Button
        onClick={handleLogout}
        variant="outlined"
        color="inherit"
        sx={{
          textTransform: "none",
          borderRadius: 2,
          borderColor: "divider",
        }}
      >
        Logout
      </Button>

      <Typography>@Qashio-2026</Typography>
    </Box>
  );

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        bgcolor: "background.default",
        overflow: "hidden",
      }}
    >
      {isMobile ? (
        <>
          <AppBar
            position="sticky"
            elevation={0}
            sx={{ bgcolor: "rgba(246, 244, 240, 0.96)", color: "text.primary" }}
          >
            <Toolbar sx={{ justifyContent: "space-between" }}>
              <IconButton onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
              </IconButton>
              <Typography sx={{ fontWeight: 600 }}>
                {user?.fullName ?? user?.email ?? "Company"}
              </Typography>
              <Box sx={{ width: 40 }} />
            </Toolbar>
          </AppBar>
          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            ModalProps={{ keepMounted: true }}
          >
            {SidebarContent}
          </Drawer>
        </>
      ) : (
        <Box component="aside" sx={{ width: 260, minHeight: "100vh" }}>
          {SidebarContent}
        </Box>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 4 },
          overflow: "auto",
          minHeight: 0,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
