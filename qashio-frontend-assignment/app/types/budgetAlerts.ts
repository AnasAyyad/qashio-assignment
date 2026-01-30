export interface BudgetAlert {
  id: string;
  budgetId: string;
  categoryId: string;
  currency: string;
  budgetAmount: string;
  spentAmount: string;
  periodStart: string;
  periodEnd: string;
  triggeredAt: string;
  readAt?: string | null;
}
