import type { Category } from '@/app/types/categories';

export type TransactionStatus = 'Completed' | 'Pending' | 'Failed';
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string;
  reference?: string;
  counterparty?: string;
  amount: string;
  currency: string;
  type: TransactionType;
  status: TransactionStatus;
  narration?: string;
  categoryId: string;
  category?: Category;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionPayload {
  date: string;
  amount: string;
  currency: string;
  type: TransactionType;
  status?: TransactionStatus;
  categoryId: string;
  reference?: string;
  counterparty?: string;
  narration?: string;
}
