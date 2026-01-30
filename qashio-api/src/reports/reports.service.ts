import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { formatDecimal, toDecimal } from '../common/utils/decimal.util';
import { Transaction } from '../transactions/transaction.entity';
import { TransactionStatus, TransactionType } from '../transactions/transaction.enums';
import { Category } from '../categories/category.entity';
import { QueryReportsDto } from './dto/query-reports.dto';

type DateRange = { startDate: string; endDate: string };

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async getSummary(userId: string, query: QueryReportsDto) {
    const { startDate, endDate } = this.resolveRange(query);
    const currency = query.currency?.toUpperCase();

    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .where('t.userId = :userId', { userId })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.date::date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });

    if (currency) {
      qb.andWhere('t.currency = :currency', { currency });
    }

    const totals = await qb
      .select(
        'COALESCE(SUM(CASE WHEN t.type = :income THEN t.amount ELSE 0 END), 0)',
        'income',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN t.type = :expense THEN t.amount ELSE 0 END), 0)',
        'expense',
      )
      .setParameters({
        income: TransactionType.INCOME,
        expense: TransactionType.EXPENSE,
      })
      .getRawOne<{ income: string; expense: string }>();

    const income = toDecimal(totals?.income ?? '0');
    const expense = toDecimal(totals?.expense ?? '0');

    return {
      currency: currency ?? 'ALL',
      range: { startDate, endDate },
      totals: {
        income: formatDecimal(income),
        expense: formatDecimal(expense),
        net: formatDecimal(income.minus(expense)),
      },
    };
  }

  async getCategoryBreakdown(userId: string, query: QueryReportsDto) {
    const { startDate, endDate } = this.resolveRange(query);
    const currency = query.currency?.toUpperCase();

    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .leftJoin(Category, 'c', 'c.id = t.categoryId')
      .select('t.categoryId', 'categoryId')
      .addSelect('c.name', 'categoryName')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'expense')
      .where('t.userId = :userId', { userId })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.date::date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('t.categoryId')
      .addGroupBy('c.name')
      .orderBy('expense', 'DESC');

    if (currency) {
      qb.andWhere('t.currency = :currency', { currency });
    }

    const rows = await qb.getRawMany<{
      categoryId: string;
      categoryName: string | null;
      expense: string;
    }>();

    return {
      currency: currency ?? 'ALL',
      range: { startDate, endDate },
      categories: rows.map((row) => ({
        categoryId: row.categoryId,
        categoryName: row.categoryName ?? 'Uncategorized',
        expense: row.expense ?? '0',
      })),
    };
  }

  async getTrends(userId: string, query: QueryReportsDto) {
    const { startDate, endDate } = this.resolveRange(query);
    const currency = query.currency?.toUpperCase();

    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .select('t.date::date', 'date')
      .addSelect(
        'COALESCE(SUM(CASE WHEN t.type = :income THEN t.amount ELSE 0 END), 0)',
        'income',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN t.type = :expense THEN t.amount ELSE 0 END), 0)',
        'expense',
      )
      .where('t.userId = :userId', { userId })
      .andWhere('t.status = :status', { status: TransactionStatus.COMPLETED })
      .andWhere('t.date::date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .setParameters({
        income: TransactionType.INCOME,
        expense: TransactionType.EXPENSE,
      })
      .groupBy('t.date::date')
      .orderBy('t.date::date', 'ASC');

    if (currency) {
      qb.andWhere('t.currency = :currency', { currency });
    }

    const rows = await qb.getRawMany<{
      date: string;
      income: string;
      expense: string;
    }>();

    return {
      currency: currency ?? 'ALL',
      range: { startDate, endDate },
      points: rows.map((row) => ({
        date: row.date,
        income: row.income ?? '0',
        expense: row.expense ?? '0',
      })),
    };
  }

  private resolveRange(query: QueryReportsDto): DateRange {
    const end = query.endDate ? this.parseDate(query.endDate) : new Date();
    const start = query.startDate
      ? this.parseDate(query.startDate)
      : new Date(end);

    if (!query.startDate) {
      start.setDate(start.getDate() - 29);
    }

    if (start > end) {
      throw new BadRequestException('Start date must be before end date');
    }

    return {
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
    };
  }

  private parseDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date');
    }
    return date;
  }
}
