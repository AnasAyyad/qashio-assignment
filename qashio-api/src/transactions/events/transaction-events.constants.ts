import { TransactionStatus, TransactionType } from '../transaction.enums';

export const TRANSACTIONS_TOPIC = 'transactions.events';

export interface TransactionEventPayload {
  transactionId: string;
  userId: string;
  categoryId: string;
  transactionDate: string;
  amount: string;
  currency: string;
  type: TransactionType;
  status: TransactionStatus;
  occurredAt: string;
  eventType: 'created' | 'updated';
}
