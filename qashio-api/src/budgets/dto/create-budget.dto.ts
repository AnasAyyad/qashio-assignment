import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsString,
  IsUUID,
  Matches,
  ValidateIf,
} from 'class-validator';
import { BudgetPeriod } from '../budget.enums';

export class CreateBudgetDto {
  @IsUUID()
  categoryId: string;

  @IsDecimal(
    { decimal_digits: '0,5' },
    { message: 'Amount must have at most 5 decimal places' },
  )
  amount: string;

  @Matches(/^[A-Z]{3}$/)
  currency: string;

  @IsEnum(BudgetPeriod)
  period: BudgetPeriod;

  @IsDateString()
  startDate: string;

  @ValidateIf((object) => object.period === BudgetPeriod.CUSTOM)
  @IsDateString()
  endDate?: string;
}
