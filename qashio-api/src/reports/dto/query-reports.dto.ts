import { IsDateString, IsOptional, IsString, Length } from 'class-validator';

export class QueryReportsDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;
}
