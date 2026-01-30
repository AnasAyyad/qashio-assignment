import { apiRequest } from './api';
import type { PaginatedResponse } from '@/app/types/api';
import type {
  Transaction,
  TransactionPayload,
  TransactionStatus,
  TransactionType,
} from '@/app/types/transactions';

export const getTransactions = (params?: {
  searchTerm?: string;
  categoryId?: string;
  status?: TransactionStatus;
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  minAmount?: string;
  maxAmount?: string;
  page?: number;
  limit?: number;
  sortBy?: 'date' | 'amount' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
}) => {
  const query = new URLSearchParams();
  if (params?.searchTerm) query.set('searchTerm', params.searchTerm);
  if (params?.categoryId) query.set('categoryId', params.categoryId);
  if (params?.status) query.set('status', params.status);
  if (params?.type) query.set('type', params.type);
  if (params?.startDate) query.set('startDate', params.startDate);
  if (params?.endDate) query.set('endDate', params.endDate);
  if (params?.minAmount) query.set('minAmount', params.minAmount);
  if (params?.maxAmount) query.set('maxAmount', params.maxAmount);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.sortBy) query.set('sortBy', params.sortBy);
  if (params?.sortOrder) query.set('sortOrder', params.sortOrder);
  const suffix = query.toString();
  return apiRequest<PaginatedResponse<Transaction>>(
    `/transactions${suffix ? `?${suffix}` : ''}`,
  );
};

export const createTransaction = (payload: TransactionPayload) =>
  apiRequest<Transaction>('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateTransaction = (
  id: string,
  payload: Partial<TransactionPayload>,
) =>
  apiRequest<Transaction>(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteTransaction = (id: string) =>
  apiRequest<{ deleted: true }>(`/transactions/${id}`, { method: 'DELETE' });
