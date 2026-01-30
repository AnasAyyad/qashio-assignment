import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Consumer, logLevel } from 'kafkajs';
import { BudgetAlertsService } from '../budgets/alerts/budget-alerts.service';
import { TRANSACTIONS_TOPIC, TransactionEventPayload } from './events/transaction-events.constants';
import { TransactionStatus, TransactionType } from './transaction.enums';

@Injectable()
export class TransactionsKafkaConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TransactionsKafkaConsumer.name);
  private consumer: Consumer | null = null;
  private enabled = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly budgetAlertsService: BudgetAlertsService,
  ) {
    const broker = this.configService.get<string>('KAFKA_BROKER');
    if (!broker) {
      return;
    }

    this.enabled = true;
    const kafka = new Kafka({
      clientId: 'qashio-api-consumer',
      brokers: [broker],
      logLevel: logLevel.WARN,
    });

    this.consumer = kafka.consumer({ groupId: 'qashio-transactions-consumer' });
  }

  async onModuleInit() {
    if (!this.enabled || !this.consumer) {
      this.logger.log('Kafka consumer disabled: KAFKA_BROKER not configured');
      return;
    }

    try {
      const maxRetries = 5;
      for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
        try {
          await this.consumer.connect();
          await this.consumer.subscribe({
            topic: TRANSACTIONS_TOPIC,
            fromBeginning: false,
          });
          await this.consumer.run({
            eachMessage: async ({ message }) => {
              if (!message.value) {
                return;
              }

              const raw = message.value.toString();
              try {
                const payload = JSON.parse(raw) as TransactionEventPayload;
                if (
                  payload.type === TransactionType.EXPENSE &&
                  payload.status === TransactionStatus.COMPLETED
                ) {
                  await this.budgetAlertsService.handleTransactionEvent(payload);
                }
              } catch (error) {
                this.logger.warn('Failed to process Kafka message');
                this.logger.error(error as Error);
              }
            },
          });
          break;
        } catch (error) {
          this.logger.warn(
            `Kafka consumer connection failed (attempt ${attempt}/${maxRetries})`,
          );
          if (attempt === maxRetries) {
            throw error;
          }
          await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        }
      }

      this.logger.log('Kafka consumer connected');
    } catch (error) {
      this.logger.error('Kafka consumer connection failed', error as Error);
    }
  }

  async onModuleDestroy() {
    if (this.consumer) {
      await this.consumer.disconnect();
    }
  }
}
