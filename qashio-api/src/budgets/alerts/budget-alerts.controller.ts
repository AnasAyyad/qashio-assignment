import {
  Controller,
  Get,
  MessageEvent,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Observable, filter, map } from 'rxjs';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { BudgetAlertsService } from './budget-alerts.service';
import { QueryBudgetAlertsDto } from './dto/query-budget-alerts.dto';

@ApiTags('Budget Alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('budget-alerts')
export class BudgetAlertsController {
  constructor(private readonly budgetAlertsService: BudgetAlertsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query() query: QueryBudgetAlertsDto) {
    return this.budgetAlertsService.findAll(user.userId, query.status);
  }

  @Patch(':id/read')
  markRead(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.budgetAlertsService.markRead(user.userId, id);
  }

  @Sse('stream')
  stream(@CurrentUser() user: AuthUser): Observable<MessageEvent> {
    return this.budgetAlertsService.streamAlerts().pipe(
      filter((alert) => alert.userId === user.userId),
      map((alert) => ({
        data: {
          id: alert.id,
          budgetId: alert.budgetId,
          categoryId: alert.categoryId,
          currency: alert.currency,
          budgetAmount: alert.budgetAmount,
          spentAmount: alert.spentAmount,
          periodStart: alert.periodStart,
          periodEnd: alert.periodEnd,
          triggeredAt: alert.triggeredAt,
          readAt: alert.readAt,
        },
        type: 'budget.alert',
      })),
    );
  }
}
