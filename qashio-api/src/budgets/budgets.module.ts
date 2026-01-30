import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/category.entity';
import { Transaction } from '../transactions/transaction.entity';
import { Budget } from './entities/budget.entity';
import { BudgetAlert } from './entities/budget-alert.entity';
import { BudgetAlertsController } from './alerts/budget-alerts.controller';
import { BudgetsController } from './budgets.controller';
import { BudgetsService } from './budgets.service';
import { BudgetAlertsService } from './alerts/budget-alerts.service';

@Module({
  imports: [TypeOrmModule.forFeature([Budget, BudgetAlert, Category, Transaction])],
  controllers: [BudgetsController, BudgetAlertsController],
  providers: [BudgetsService, BudgetAlertsService],
  exports: [BudgetAlertsService],
})
export class BudgetsModule {}
