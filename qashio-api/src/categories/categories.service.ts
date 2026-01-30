import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { QueryCategoriesDto } from './dto/query-categories.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './category.entity';
import { Transaction } from '../transactions/transaction.entity';
import { TransactionStatus } from '../transactions/transaction.enums';
import { PaginatedResponse } from '../common/utils/pagination';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async create(userId: string, dto: CreateCategoryDto) {
    const existing = await this.categoryRepository.findOne({
      where: { userId, name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Category already exists');
    }

    const category = this.categoryRepository.create({
      userId,
      name: dto.name,
      description: dto.description,
    });

    return this.categoryRepository.save(category);
  }

  async findAll(
    userId: string,
    query?: QueryCategoriesDto,
  ): Promise<PaginatedResponse<Category>> {
    const sortBy = query?.sortBy ?? 'name';
    const sortOrder = (query?.sortOrder ?? 'asc').toUpperCase() as 'ASC' | 'DESC';

    if (query?.startDate && query?.endDate) {
      const start = new Date(query.startDate);
      const end = new Date(query.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new BadRequestException('Invalid date range');
      }
      if (start > end) {
        throw new BadRequestException('startDate must be before endDate');
      }
    }

    const orderByMap: Record<'name' | 'description' | 'createdAt', keyof Category> = {
      name: 'name',
      description: 'description',
      createdAt: 'createdAt',
    };

    const qb = this.categoryRepository
      .createQueryBuilder('c')
      .where('c.userId = :userId', { userId });

    if (query?.searchTerm) {
      qb.andWhere('(c.name ILIKE :term OR c.description ILIKE :term)', {
        term: `%${query.searchTerm}%`,
      });
    }

    if (query?.startDate) {
      qb.andWhere('c.createdAt >= :startDate', {
        startDate: new Date(query.startDate),
      });
    }

    if (query?.endDate) {
      qb.andWhere('c.createdAt <= :endDate', {
        endDate: new Date(query.endDate),
      });
    }

    qb.orderBy(`c.${orderByMap[sortBy]}`, sortOrder);

    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;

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

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.categoryRepository.findOne({
      where: { id, userId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.name && dto.name !== category.name) {
      const existing = await this.categoryRepository.findOne({
        where: { userId, name: dto.name },
      });
      if (existing) {
        throw new ConflictException('Category already exists');
      }
    }

    const hasCompletedTransactions = await this.transactionRepository.exist({
      where: {
        userId,
        categoryId: id,
        status: TransactionStatus.COMPLETED,
      },
    });

    if (hasCompletedTransactions) {
      throw new ConflictException(
        'Category cannot be updated because it is linked to completed transactions',
      );
    }

    const merged = this.categoryRepository.merge(category, dto);
    return this.categoryRepository.save(merged);
  }
}
