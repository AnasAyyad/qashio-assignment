import { apiRequest } from "@/lib/api";
import type { BudgetAlert } from "@/app/types/budgetAlerts";

export const getBudgetAlerts = (params?: { status?: "unread" | "all" }) => {
  const status = params?.status ?? "unread";
  return apiRequest<BudgetAlert[]>(
    `/budget-alerts?status=${encodeURIComponent(status)}`,
  );
};

export const markBudgetAlertRead = (id: string) =>
  apiRequest<BudgetAlert>(`/budget-alerts/${id}/read`, {
    method: "PATCH",
  });
