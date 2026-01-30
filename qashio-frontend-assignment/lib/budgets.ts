import { apiRequest } from "./api";
import type { PaginatedResponse } from "@/app/types/api";
import type { Budget, BudgetPayload } from "@/app/types/budgets";

export const getBudgets = (params?: {
  sortBy?: "startDate" | "amount" | "createdAt" | "category" | "period" | "remaining";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  categoryId?: string;
  period?: "weekly" | "monthly" | "yearly" | "custom";
  overBudget?: "over" | "normal";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) => {
  const query = new URLSearchParams();
  if (params?.sortBy) {
    query.set("sortBy", params.sortBy);
  }
  if (params?.sortOrder) {
    query.set("sortOrder", params.sortOrder);
  }
  if (params?.searchTerm) {
    query.set("searchTerm", params.searchTerm);
  }
  if (params?.categoryId) {
    query.set("categoryId", params.categoryId);
  }
  if (params?.period) {
    query.set("period", params.period);
  }
  if (params?.overBudget) {
    query.set("overBudget", params.overBudget);
  }
  if (params?.startDate) {
    query.set("startDate", params.startDate);
  }
  if (params?.endDate) {
    query.set("endDate", params.endDate);
  }
  if (params?.page) {
    query.set("page", String(params.page));
  }
  if (params?.limit) {
    query.set("limit", String(params.limit));
  }
  const suffix = query.toString();
  return apiRequest<PaginatedResponse<Budget>>(
    `/budgets${suffix ? `?${suffix}` : ""}`,
  );
};

export const createBudget = (payload: BudgetPayload) =>
  apiRequest<Budget>("/budgets", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateBudget = (id: string, payload: Partial<BudgetPayload>) =>
  apiRequest<Budget>(`/budgets/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteBudget = (id: string) =>
  apiRequest<{ deleted: boolean }>(`/budgets/${id}`, { method: "DELETE" });
