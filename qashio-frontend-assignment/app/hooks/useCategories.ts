import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCategory,
  getCategories,
  updateCategory,
} from '@/lib/categories';
import type { CategoryPayload } from '@/app/types/categories';

export const useCategoriesQuery = (params?: {
  sortBy?: 'name' | 'description' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  searchTerm?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) =>
  useQuery({
    queryKey: [
      'categories',
      params?.sortBy,
      params?.sortOrder,
      params?.searchTerm,
      params?.startDate,
      params?.endDate,
      params?.page,
      params?.limit,
    ],
    queryFn: () => getCategories(params),
  });

export const useCreateCategoryMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CategoryPayload) => createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

export const useUpdateCategoryMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CategoryPayload;
    }) => updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};
