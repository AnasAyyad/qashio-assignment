import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/category.entity';
import { EventsModule } from '../events/events.module';
import { BudgetsModule } from '../budgets/budgets.module';
import { TransactionsKafkaConsumer } from './transactions.kafka-consumer';
import { Transaction } from './transaction.entity';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction, Category]), EventsModule, BudgetsModule],
  controllers: [TransactionsController],
  providers: [TransactionsService, TransactionsKafkaConsumer],
  exports: [TransactionsService],
})
export class TransactionsModule {}
