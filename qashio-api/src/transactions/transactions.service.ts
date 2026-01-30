import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { KafkaService } from '../events/kafka.service';
import { Transaction } from './transaction.entity';
import { TransactionStatus } from './transaction.enums';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { QueryTransactionsDto } from './dto/query-transactions.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { toDecimal } from '../common/utils/decimal.util';
import {
  TRANSACTIONS_TOPIC,
  TransactionEventPayload,
} from './events/transaction-events.constants';
import { PaginatedResponse } from '../common/utils/pagination';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly dataSource: DataSource,
    private readonly kafkaService: KafkaService,
  ) {}

  async create(userId: string, dto: CreateTransactionDto) {
    if (toDecimal(dto.amount).lte(0)) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    if (dto.status === TransactionStatus.FAILED) {
      throw new BadRequestException('Failed status can only be set from pending');
    }

    const created = await this.dataSource.transaction(async (manager) => {
      const category = await manager.findOne(Category, {
        where: { id: dto.categoryId, userId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      const transaction = manager.create(Transaction, {
        ...dto,
        userId,
        categoryId: category.id,
        category,
        date: new Date(dto.date),
        status: dto.status ?? TransactionStatus.COMPLETED,
      });

      return manager.save(transaction);
    });

    await this.publishEvent(created, 'created');

    const transactionWithCategory = await this.transactionRepository.findOne({
      where: { id: created.id, userId },
      relations: ['category'],
    });

    return transactionWithCategory ?? created;
  }

  async findAll(
    userId: string,
    query: QueryTransactionsDto,
  ): Promise<PaginatedResponse<Transaction>> {
    if (
      query.minAmount &&
      query.maxAmount &&
      toDecimal(query.minAmount).gt(toDecimal(query.maxAmount))
    ) {
      throw new BadRequestException('minAmount cannot be greater than maxAmount');
    }

    if (query.startDate && query.endDate) {
      const start = new Date(query.startDate);
      const end = new Date(query.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new BadRequestException('Invalid date range');
      }
      if (start > end) {
        throw new BadRequestException('startDate must be before endDate');
      }
    }

    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.category', 'category')
      .where('t.userId = :userId', { userId });

    if (query.categoryId) {
      qb.andWhere('t.categoryId = :categoryId', { categoryId: query.categoryId });
    }

    if (query.type) {
      qb.andWhere('t.type = :type', { type: query.type });
    }

    if (query.status) {
      qb.andWhere('t.status = :status', { status: query.status });
    }

    if (query.startDate) {
      qb.andWhere('t.date >= :startDate', {
        startDate: new Date(query.startDate),
      });
    }

    if (query.endDate) {
      qb.andWhere('t.date <= :endDate', {
        endDate: new Date(query.endDate),
      });
    }

    if (query.searchTerm) {
      qb.andWhere(
        '(t.reference ILIKE :term OR t.counterparty ILIKE :term OR t.narration ILIKE :term)',
        { term: `%${query.searchTerm}%` },
      );
    }

    if (query.minAmount) {
      qb.andWhere('t.amount >= :minAmount', { minAmount: query.minAmount });
    }

    if (query.maxAmount) {
      qb.andWhere('t.amount <= :maxAmount', { maxAmount: query.maxAmount });
    }

    const sortByMap: Record<string, string> = {
      date: 't.date',
      amount: 't.amount',
      createdAt: 't.createdAt',
      status: 't.status',
    };

    const sortBy = sortByMap[query.sortBy ?? 'date'] ?? 't.date';
    const sortOrder = (query.sortOrder ?? 'desc').toUpperCase() as
      | 'ASC'
      | 'DESC';

    qb.orderBy(sortBy, sortOrder);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async findOne(userId: string, id: string) {
    const transaction = await this.transactionRepository.findOne({
      where: { id, userId },
      relations: ['category'],
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    if (dto.amount && toDecimal(dto.amount).lte(0)) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    const updated = await this.dataSource.transaction(async (manager) => {
      const transaction = await manager.findOne(Transaction, {
        where: { id, userId },
      });

      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      if (
        dto.status &&
        transaction.status !== TransactionStatus.PENDING
      ) {
        throw new BadRequestException('Only pending transactions can change status');
      }

      if (dto.categoryId && dto.categoryId !== transaction.categoryId) {
        const category = await manager.findOne(Category, {
          where: { id: dto.categoryId, userId },
        });
        if (!category) {
          throw new NotFoundException('Category not found');
        }
      }

      const nextDate = dto.date ? new Date(dto.date) : transaction.date;
      if (Number.isNaN(nextDate.getTime())) {
        throw new BadRequestException('Invalid transaction date');
      }

      const merged = manager.merge(Transaction, transaction, {
        ...dto,
        date: nextDate,
      });

      return manager.save(merged);
    });

    await this.publishEvent(updated, 'updated');

    const transactionWithCategory = await this.transactionRepository.findOne({
      where: { id: updated.id, userId },
      relations: ['category'],
    });

    return transactionWithCategory ?? updated;
  }

  async remove(userId: string, id: string) {
    const result = await this.transactionRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('Transaction not found');
    }

    return { deleted: true };
  }

  private async publishEvent(
    transaction: Transaction,
    type: 'created' | 'updated',
  ) {
    const payload: TransactionEventPayload = {
      transactionId: transaction.id,
      userId: transaction.userId,
      categoryId: transaction.categoryId,
      transactionDate: transaction.date.toISOString(),
      amount: transaction.amount,
      currency: transaction.currency,
      type: transaction.type,
      status: transaction.status,
      occurredAt: new Date().toISOString(),
      eventType: type,
    };

    await this.kafkaService.emit(TRANSACTIONS_TOPIC, payload);
  }
}
