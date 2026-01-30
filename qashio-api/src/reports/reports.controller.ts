import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { QueryReportsDto } from './dto/query-reports.dto';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')
  getSummary(@CurrentUser() user: AuthUser, @Query() query: QueryReportsDto) {
    return this.reportsService.getSummary(user.userId, query);
  }

  @Get('categories')
  getCategories(@CurrentUser() user: AuthUser, @Query() query: QueryReportsDto) {
    return this.reportsService.getCategoryBreakdown(user.userId, query);
  }

  @Get('trends')
  getTrends(@CurrentUser() user: AuthUser, @Query() query: QueryReportsDto) {
    return this.reportsService.getTrends(user.userId, query);
  }
}
