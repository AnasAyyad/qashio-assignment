import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private producer: Producer | null = null;
  private enabled = false;
  private isConnected = false;

  constructor(private readonly configService: ConfigService) {
    const broker = this.configService.get<string>('KAFKA_BROKER');
    if (!broker) {
      return;
    }

    this.enabled = true;
    const kafka = new Kafka({
      clientId: 'qashio-api',
      brokers: [broker],
    });
    this.producer = kafka.producer();
  }

  async onModuleInit() {
    if (!this.enabled || !this.producer) {
      this.logger.log('Kafka disabled: KAFKA_BROKER not configured');
      return;
    }

    const maxRetries = 5;
    for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
      try {
        await this.producer.connect();
        this.isConnected = true;
        this.logger.log('Kafka producer connected');
        return;
      } catch (error) {
        this.logger.warn(`Kafka connection failed (attempt ${attempt}/${maxRetries})`);
        if (attempt === maxRetries) {
          this.logger.error('Kafka producer could not connect', error as Error);
          this.enabled = false;
        } else {
          await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        }
      }
    }
  }

  async emit(topic: string, payload: unknown) {
    if (!this.enabled || !this.producer || !this.isConnected) {
      return;
    }

    try {
      await this.producer.send({
        topic,
        messages: [{ value: JSON.stringify(payload) }],
      });
    } catch (error) {
      this.logger.warn(`Kafka emit failed for topic ${topic}`);
      this.logger.error(error as Error);
    }
  }

  async onModuleDestroy() {
    if (this.producer) {
      await this.producer.disconnect();
    }
  }
}
