import { apiRequest } from "./api";
import type { PaginatedResponse } from "@/app/types/api";
import type { Category, CategoryPayload } from "@/app/types/categories";

export const getCategories = (params?: {
  sortBy?: "name" | "description" | "createdAt";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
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
  return apiRequest<PaginatedResponse<Category>>(
    `/categories${suffix ? `?${suffix}` : ""}`,
  );
};

export const createCategory = (payload: CategoryPayload) =>
  apiRequest<Category>("/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateCategory = (id: string, payload: CategoryPayload) =>
  apiRequest<Category>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const hasCompletedTransactions = async (categoryId: string) => {
  const [transactionResponse, budgetResponse] = await Promise.all([
    apiRequest<PaginatedResponse<unknown>>(
      `/transactions?categoryId=${categoryId}&status=Completed&limit=1`,
    ),
    apiRequest<PaginatedResponse<unknown>>(
      `/budgets?categoryId=${categoryId}&limit=1`,
    ),
  ]);
  return transactionResponse.meta.total > 0 || budgetResponse.meta.total > 0;
};
