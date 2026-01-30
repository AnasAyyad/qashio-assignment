"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE_URL } from "@/lib/api";
import { getBudgetAlerts, markBudgetAlertRead } from "@/lib/budget-alerts";
import type { BudgetAlert } from "@/app/types/budgetAlerts";

export type BudgetAlertEvent = BudgetAlert;

export const useBudgetAlertsStream = ({
  enabled,
  onAlert,
}: {
  enabled: boolean;
  onAlert?: (alert: BudgetAlertEvent) => void;
}) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const streamUrl = `${API_BASE_URL}/budget-alerts/stream`;
    const source = new EventSource(streamUrl, { withCredentials: true });

    const handleAlert = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data) as BudgetAlertEvent;
        onAlert?.(payload);
        queryClient.invalidateQueries({ queryKey: ["budgets"] });
        queryClient.invalidateQueries({ queryKey: ["budgetAlerts"] });
      } catch {
        // ignore malformed payloads
      }
    };

    source.addEventListener("budget.alert", handleAlert);
    source.onmessage = handleAlert;

    return () => {
      source.close();
    };
  }, [enabled, onAlert, queryClient]);
};

export const useBudgetAlertsQuery = ({
  status = "unread",
  enabled = true,
}: {
  status?: "unread" | "all";
  enabled?: boolean;
} = {}) =>
  useQuery({
    queryKey: ["budgetAlerts", status],
    queryFn: () => getBudgetAlerts({ status }),
    enabled,
  });

export const useMarkBudgetAlertReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markBudgetAlertRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgetAlerts"] });
    },
  });
};
