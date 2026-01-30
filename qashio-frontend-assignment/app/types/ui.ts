import type { GridSortModel } from '@mui/x-data-grid';
import type { ReactNode } from 'react';
import type { Budget } from '@/app/types/budgets';
import type { Category } from '@/app/types/categories';
import type { Transaction } from '@/app/types/transactions';

export interface ListPageShellProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  filters?: ReactNode;
  children: ReactNode;
}

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export interface AuthGateProps {
  children: ReactNode;
}

export interface AuthBootstrapProps {
  onAuthError?: (error: unknown) => void;
}

export interface SortHeaderProps {
  label: string;
  field: string;
  sortModel: GridSortModel;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export interface CategorySelectProps {
  label?: string;
  value: string;
  onChange: (value: string, label?: string) => void;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  placeholder?: string;
  selectedLabel?: string;
  includeAllOption?: boolean;
  allLabel?: string;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  minWidth?: number;
  showAction?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

export interface CategoryDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  category?: Category | null;
  existingNames: string[];
  onClose: () => void;
  onSaved?: (category: Category) => void;
}

export interface BudgetDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  budget?: Budget | null;
  onClose: () => void;
}

export interface BudgetFormValues {
  categoryId: string;
  amount: string;
  currency: string;
  period: 'weekly' | 'monthly' | 'yearly' | 'custom';
  startDate: string;
  endDate?: string;
}

export interface TransactionDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  transaction?: Transaction | null;
  onClose: () => void;
}

export interface TransactionFormValues {
  date: string;
  amount: string;
  currency: string;
  type: 'income' | 'expense';
  status?: 'Completed' | 'Pending' | 'Failed';
  categoryId: string;
  reference?: string;
  counterparty?: string;
  narration?: string;
}

export interface PageLayoutProps {
  children: ReactNode;
}

export interface DashboardLayoutProps {
  children: ReactNode;
}

export interface NavItem {
  label: string;
  href: string;
  icon: 'transactions' | 'categories' | 'budgets' | 'reports';
}
