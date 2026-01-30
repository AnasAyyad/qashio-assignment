import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { TransactionStatus, TransactionType } from '../transaction.enums';

export class CreateTransactionDto {
  @IsDateString()
  date: string;

  @IsDecimal(
    { decimal_digits: '0,5' },
    { message: 'Amount must have at most 5 decimal places' },
  )
  amount: string;

  @Matches(/^[A-Z]{3}$/)
  currency: string;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @IsUUID()
  categoryId: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  reference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  counterparty?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  narration?: string;
}
