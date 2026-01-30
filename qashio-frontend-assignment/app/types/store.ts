import type { TransactionFilters } from '@/app/types';

export interface TransactionState {
  filters: TransactionFilters;
  setDateRange: (startDate: Date | null, endDate: Date | null) => void;
  setSearchTerm: (term: string) => void;
  resetFilters: () => void;
}
