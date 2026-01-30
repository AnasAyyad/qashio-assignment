import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from '@/lib/budgets';
import type { BudgetPayload } from '@/app/types/budgets';

export const useBudgetsQuery = (params?: {
  sortBy?: 'startDate' | 'amount' | 'createdAt' | 'category' | 'period' | 'remaining';
  sortOrder?: 'asc' | 'desc';
  searchTerm?: string;
  categoryId?: string;
  period?: 'weekly' | 'monthly' | 'yearly' | 'custom';
  overBudget?: 'over' | 'normal';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) =>
  useQuery({
    queryKey: [
      'budgets',
      params?.sortBy,
      params?.sortOrder,
      params?.searchTerm,
      params?.categoryId,
      params?.period,
      params?.overBudget,
      params?.startDate,
      params?.endDate,
      params?.page,
      params?.limit,
    ],
    queryFn: () => getBudgets(params),
  });

export const useCreateBudgetMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BudgetPayload) => createBudget(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
};

export const useUpdateBudgetMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<BudgetPayload> }) =>
      updateBudget(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
};

export const useDeleteBudgetMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBudget(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
};
