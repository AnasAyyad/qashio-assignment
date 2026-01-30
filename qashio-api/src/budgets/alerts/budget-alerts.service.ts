import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Observable, Subject } from 'rxjs';
import { toDecimal } from '../../common/utils/decimal.util';
import { Transaction } from '../../transactions/transaction.entity';
import {
  TransactionStatus,
  TransactionType,
} from '../../transactions/transaction.enums';
import { TransactionEventPayload } from '../../transactions/events/transaction-events.constants';
import { BudgetAlert } from '../entities/budget-alert.entity';
import { Budget } from '../entities/budget.entity';

@Injectable()
export class BudgetAlertsService {
  private readonly logger = new Logger(BudgetAlertsService.name);
  private readonly alertStream = new Subject<BudgetAlert>();

  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    @InjectRepository(BudgetAlert)
    private readonly budgetAlertRepository: Repository<BudgetAlert>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async handleTransactionEvent(payload: TransactionEventPayload) {
    if (payload.type !== TransactionType.EXPENSE) {
      return;
    }

    const transactionDate = new Date(payload.transactionDate);
    if (Number.isNaN(transactionDate.getTime())) {
      this.logger.warn('Skipping budget check due to invalid transaction date');
      return;
    }

    const dateOnly = transactionDate.toISOString().slice(0, 10);

    const budgets = await this.budgetRepository.find({
      where: {
        userId: payload.userId,
        categoryId: payload.categoryId,
        currency: payload.currency,
        startDate: LessThanOrEqual(dateOnly),
        endDate: MoreThanOrEqual(dateOnly),
      },
    });

    if (!budgets.length) {
      return;
    }

    for (const budget of budgets) {
      const existingAlert = await this.budgetAlertRepository.findOne({
        where: { budgetId: budget.id },
      });

      if (existingAlert) {
        continue;
      }

      const spent = await this.calculateSpent(
        payload.userId,
        budget.categoryId,
        budget.currency,
        budget.startDate,
        budget.endDate,
      );

      const spentDecimal = toDecimal(spent);
      const budgetDecimal = toDecimal(budget.amount);

      if (spentDecimal.lte(budgetDecimal)) {
        continue;
      }

      const alert = this.budgetAlertRepository.create({
        budgetId: budget.id,
        userId: budget.userId,
        categoryId: budget.categoryId,
        currency: budget.currency,
        budgetAmount: budget.amount,
        spentAmount: spentDecimal.toFixed(2),
        periodStart: budget.startDate,
        periodEnd: budget.endDate,
      });

      const savedAlert = await this.budgetAlertRepository.save(alert);
      this.alertStream.next(savedAlert);
      this.logger.warn(
        `Budget exceeded for category ${budget.categoryId} (${spentDecimal.toFixed(2)} > ${budget.amount})`,
      );
    }
  }

  async findAll(userId: string, status: 'unread' | 'all' = 'unread') {
    const qb = this.budgetAlertRepository
      .createQueryBuilder('alert')
      .where('alert.userId = :userId', { userId })
      .orderBy('alert.triggeredAt', 'DESC');

    if (status !== 'all') {
      qb.andWhere('alert.readAt IS NULL');
    }

    return qb.getMany();
  }

  async markRead(userId: string, alertId: string) {
    const alert = await this.budgetAlertRepository.findOne({
      where: { id: alertId, userId },
    });

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    if (!alert.readAt) {
      alert.readAt = new Date();
      await this.budgetAlertRepository.save(alert);
    }

    return alert;
  }

  streamAlerts(): Observable<BudgetAlert> {
    return this.alertStream.asObservable();
  }

  private async calculateSpent(
    userId: string,
    categoryId: string,
    currency: string,
    startDate: string,
    endDate: string,
  ) {
    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .select('COALESCE(SUM(t.amount), 0)', 'sum')
      .where('t.userId = :userId', { userId })
      .andWhere('t.categoryId = :categoryId', { categoryId })
      .andWhere('t.currency = :currency', { currency })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .getRawOne<{ sum: string }>();

    return result?.sum ?? '0';
  }
}
