import { IsIn, IsOptional } from 'class-validator';

export class QueryBudgetAlertsDto {
  @IsOptional()
  @IsIn(['unread', 'all'])
  status?: 'unread' | 'all';
}
