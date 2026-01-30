import type { Category } from '@/app/types/categories';

export interface Budget {
  id: string;
  categoryId: string;
  category?: Category;
  amount: string;
  currency: string;
  period: 'weekly' | 'monthly' | 'yearly' | 'custom';
  startDate: string;
  endDate: string;
  spent?: string;
  remaining?: string;
  isOverBudget?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetPayload {
  categoryId: string;
  amount: string;
  currency: string;
  period: 'weekly' | 'monthly' | 'yearly' | 'custom';
  startDate: string;
  endDate?: string;
}
