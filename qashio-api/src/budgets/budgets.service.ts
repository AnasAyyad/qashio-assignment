import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { toDecimal, formatDecimal } from '../common/utils/decimal.util';
import { Transaction } from '../transactions/transaction.entity';
import { TransactionStatus, TransactionType } from '../transactions/transaction.enums';
import { Budget } from './entities/budget.entity';
import { BudgetPeriod } from './budget.enums';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { QueryBudgetsDto } from './dto/query-budgets.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { PaginatedResponse } from '../common/utils/pagination';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly dataSource: DataSource,
  ) {}

  async create(userId: string, dto: CreateBudgetDto) {
    const { startDate, endDate } = this.resolveBudgetDates(
      dto.period,
      dto.startDate,
      dto.endDate,
    );
    if (toDecimal(dto.amount).lte(0)) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    const existing = await this.budgetRepository.findOne({
      where: {
        userId,
        categoryId: dto.categoryId,
        currency: dto.currency,
        startDate,
        endDate,
      },
    });

    if (existing) {
      throw new ConflictException('Budget already exists for this period');
    }

    const budget = await this.dataSource.transaction(async (manager) => {
      const category = await manager.findOne(Category, {
        where: { id: dto.categoryId, userId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      const entity = manager.create(Budget, {
        ...dto,
        startDate,
        endDate,
        userId,
      });

      return manager.save(entity);
    });

    const budgetWithCategory = await this.budgetRepository.findOne({
      where: { id: budget.id, userId },
      relations: ['category'],
    });

    return this.withUsage(userId, budgetWithCategory ?? budget);
  }

  async findAll(
    userId: string,
    query?: QueryBudgetsDto,
  ): Promise<PaginatedResponse<Budget>> {
    if (query?.startDate && query?.endDate) {
      this.ensureValidRange(query.startDate, query.endDate);
    }

    const sortBy = query?.sortBy ?? 'startDate';
    const sortOrder = (query?.sortOrder ?? 'desc').toUpperCase() as 'ASC' | 'DESC';

    const orderByMap: Record<
      'startDate' | 'amount' | 'createdAt' | 'category' | 'period',
      string
    > = {
      startDate: 'b.startDate',
      amount: 'b.amount',
      createdAt: 'b.createdAt',
      category: 'category.name',
      period: 'b.period',
    };

    const qb = this.budgetRepository
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.category', 'category')
      .where('b.userId = :userId', { userId });

    if (query?.searchTerm) {
      qb.andWhere(
        '(category.name ILIKE :term OR b.currency ILIKE :term OR b.period ILIKE :term)',
        { term: `%${query.searchTerm}%` },
      );
    }

    if (query?.categoryId) {
      qb.andWhere('b.categoryId = :categoryId', { categoryId: query.categoryId });
    }

    if (query?.period) {
      qb.andWhere('b.period = :period', { period: query.period });
    }

    if (query?.startDate && query?.endDate) {
      qb.andWhere('b.startDate <= :endDate AND b.endDate >= :startDate', {
        startDate: query.startDate,
        endDate: query.endDate,
      });
    } else if (query?.startDate) {
      qb.andWhere('b.endDate >= :startDate', { startDate: query.startDate });
    } else if (query?.endDate) {
      qb.andWhere('b.startDate <= :endDate', { endDate: query.endDate });
    }

    const needsSpentQuery = sortBy === 'remaining' || Boolean(query?.overBudget);
    let spentExpression: string | null = null;

    if (needsSpentQuery) {
      const spentSubQuery = qb
        .subQuery()
        .select('COALESCE(SUM(t.amount), 0)')
        .from(Transaction, 't')
        .where('t.userId = b.userId')
        .andWhere('t.categoryId = b.categoryId')
        .andWhere('t.currency = b.currency')
        .andWhere('t.type = :expenseType')
        .andWhere('t.status = :completedStatus')
        .andWhere('t.date BETWEEN b.startDate AND b.endDate')
        .getQuery();

      spentExpression = `(${spentSubQuery})`;
      qb.setParameters({
        expenseType: TransactionType.EXPENSE,
        completedStatus: TransactionStatus.COMPLETED,
      });

      if (sortBy === 'remaining') {
        qb.addSelect(spentExpression, 'spent_amount');
        qb.addSelect(`(b.amount - ${spentExpression})`, 'remaining_amount');
        qb.orderBy('remaining_amount', sortOrder);
      }
    }

    if (query?.overBudget && spentExpression) {
      qb.andWhere(
        query.overBudget === 'over'
          ? `${spentExpression} > b.amount`
          : `${spentExpression} <= b.amount`,
      );
    }

    if (sortBy !== 'remaining') {
      qb.orderBy(orderByMap[sortBy], sortOrder);
    }

    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    const budgets = await Promise.all(
      data.map((budget) => this.withUsage(userId, budget)),
    );

    return {
      data: budgets,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async findOne(userId: string, id: string) {
    const budget = await this.budgetRepository.findOne({
      where: { id, userId },
      relations: ['category'],
    });

    if (!budget) {
      throw new NotFoundException('Budget not found');
    }

    return this.withUsage(userId, budget);
  }

  async update(userId: string, id: string, dto: UpdateBudgetDto) {
    if (dto.amount && toDecimal(dto.amount).lte(0)) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    const updated = await this.dataSource.transaction(async (manager) => {
      const budget = await manager.findOne(Budget, { where: { id, userId } });
      if (!budget) {
        throw new NotFoundException('Budget not found');
      }

      const nextStartDate = dto.startDate ?? budget.startDate;
      const nextCategoryId = dto.categoryId ?? budget.categoryId;
      const nextCurrency = dto.currency ?? budget.currency;
      const nextPeriod = dto.period ?? budget.period;
      const customEndDate =
        nextPeriod === BudgetPeriod.CUSTOM
          ? dto.endDate ??
            (budget.period === BudgetPeriod.CUSTOM ? budget.endDate : undefined)
          : undefined;
      const { startDate: resolvedStartDate, endDate: resolvedEndDate } =
        this.resolveBudgetDates(nextPeriod, nextStartDate, customEndDate);

      if (dto.categoryId && dto.categoryId !== budget.categoryId) {
        const category = await manager.findOne(Category, {
          where: { id: dto.categoryId, userId },
        });

        if (!category) {
          throw new NotFoundException('Category not found');
        }
      }

      const conflicting = await manager.findOne(Budget, {
        where: {
          userId,
          categoryId: nextCategoryId,
          currency: nextCurrency,
          startDate: resolvedStartDate,
          endDate: resolvedEndDate,
        },
      });

      if (conflicting && conflicting.id !== budget.id) {
        throw new ConflictException('Budget already exists for this period');
      }

      const merged = manager.merge(Budget, budget, {
        ...dto,
        period: nextPeriod,
        startDate: resolvedStartDate,
        endDate: resolvedEndDate,
      });
      return manager.save(merged);
    });

    const budgetWithCategory = await this.budgetRepository.findOne({
      where: { id: updated.id, userId },
      relations: ['category'],
    });

    return this.withUsage(userId, budgetWithCategory ?? updated);
  }

  async remove(userId: string, id: string) {
    const result = await this.budgetRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('Budget not found');
    }

    return { deleted: true };
  }

  private ensureValidRange(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Invalid date range');
    }

    if (start > end) {
      throw new BadRequestException('startDate must be before endDate');
    }
  }

  private resolveBudgetDates(
    period: BudgetPeriod,
    startDate: string,
    endDate?: string,
  ) {
    const start = this.parseDateOnly(startDate);
    if (!start) {
      throw new BadRequestException('Invalid startDate');
    }

    if (period === BudgetPeriod.CUSTOM) {
      if (!endDate) {
        throw new BadRequestException('endDate is required for custom period');
      }

      const end = this.parseDateOnly(endDate);
      if (!end) {
        throw new BadRequestException('Invalid endDate');
      }

      if (start > end) {
        throw new BadRequestException('startDate must be before endDate');
      }

      return {
        startDate: this.formatDate(start),
        endDate: this.formatDate(end),
      };
    }

    let computedEnd: Date;
    switch (period) {
      case BudgetPeriod.WEEKLY:
        computedEnd = this.addDays(start, 6);
        break;
      case BudgetPeriod.MONTHLY: {
        const nextMonthSameDay = this.addMonthsClamped(start, 1);
        computedEnd = this.addDays(nextMonthSameDay, -1);
        break;
      }
      case BudgetPeriod.YEARLY: {
        const nextYearSameDay = this.addYearsClamped(start, 1);
        computedEnd = this.addDays(nextYearSameDay, -1);
        break;
      }
      default:
        throw new BadRequestException('Invalid budget period');
    }

    return {
      startDate: this.formatDate(start),
      endDate: this.formatDate(computedEnd),
    };
  }

  private parseDateOnly(value: string) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }
    return new Date(
      Date.UTC(
        parsed.getUTCFullYear(),
        parsed.getUTCMonth(),
        parsed.getUTCDate(),
      ),
    );
  }

  private formatDate(value: Date) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private addDays(value: Date, days: number) {
    const next = new Date(value.getTime());
    next.setUTCDate(next.getUTCDate() + days);
    return next;
  }

  private addMonthsClamped(value: Date, months: number) {
    const year = value.getUTCFullYear();
    const month = value.getUTCMonth();
    const day = value.getUTCDate();

    const targetMonthIndex = month + months;
    const targetYear = year + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const lastDayOfTargetMonth = new Date(
      Date.UTC(targetYear, normalizedMonth + 1, 0),
    ).getUTCDate();
    const clampedDay = Math.min(day, lastDayOfTargetMonth);

    return new Date(Date.UTC(targetYear, normalizedMonth, clampedDay));
  }

  private addYearsClamped(value: Date, years: number) {
    const year = value.getUTCFullYear();
    const month = value.getUTCMonth();
    const day = value.getUTCDate();
    const targetYear = year + years;
    const lastDayOfTargetMonth = new Date(
      Date.UTC(targetYear, month + 1, 0),
    ).getUTCDate();
    const clampedDay = Math.min(day, lastDayOfTargetMonth);
    return new Date(Date.UTC(targetYear, month, clampedDay));
  }

  private async withUsage(userId: string, budget: Budget) {
    const spentRaw = await this.calculateSpent(
      userId,
      budget.categoryId,
      budget.currency,
      budget.startDate,
      budget.endDate,
    );

    const amount = toDecimal(budget.amount);
    const spent = toDecimal(spentRaw);
    const remaining = amount.minus(spent);

    return {
      ...budget,
      spent: formatDecimal(spent),
      remaining: formatDecimal(remaining),
      isOverBudget: remaining.isNegative(),
    };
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
