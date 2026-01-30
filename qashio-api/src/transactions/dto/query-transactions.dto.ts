import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { TransactionStatus, TransactionType } from '../transaction.enums';

export class QueryTransactionsDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  searchTerm?: string;

  @IsOptional()
  @IsDecimal(
    { decimal_digits: '0,5' },
    { message: 'Min amount must have at most 5 decimal places' },
  )
  minAmount?: string;

  @IsOptional()
  @IsDecimal(
    { decimal_digits: '0,5' },
    { message: 'Max amount must have at most 5 decimal places' },
  )
  maxAmount?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsIn(['date', 'amount', 'createdAt', 'status'])
  sortBy?: 'date' | 'amount' | 'createdAt' | 'status' = 'date';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}
