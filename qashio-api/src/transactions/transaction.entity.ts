import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { AppBaseEntity } from '../common/entities/base.entity';
import { Category } from '../categories/category.entity';
import { User } from '../users/user.entity';
import { TransactionStatus, TransactionType } from './transaction.enums';

@Entity({ name: 'transactions' })
@Index(['userId', 'date'])
export class Transaction extends AppBaseEntity {
  @Column({ type: 'timestamptz' })
  date: Date;

  @Column({ type: 'varchar', length: 32, nullable: true })
  reference?: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  counterparty?: string;

  @Column({ type: 'decimal', precision: 18, scale: 5 })
  amount: string;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'enum', enum: TransactionStatus, default: TransactionStatus.COMPLETED })
  status: TransactionStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  narration?: string;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.transactions, {
    onDelete: 'RESTRICT',
  })
  category: Category;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, (user) => user.transactions, { onDelete: 'CASCADE' })
  user: User;
}
