import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { AppBaseEntity } from '../../common/entities/base.entity';
import { Budget } from './budget.entity';
import { User } from '../../users/user.entity';

@Entity({ name: 'budget_alerts' })
@Index(['budgetId'], { unique: true })
export class BudgetAlert extends AppBaseEntity {
  @Column({ type: 'uuid' })
  budgetId: string;

  @ManyToOne(() => Budget, { onDelete: 'CASCADE' })
  budget: Budget;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: 'uuid' })
  categoryId: string;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({ type: 'decimal', precision: 18, scale: 5 })
  budgetAmount: string;

  @Column({ type: 'decimal', precision: 18, scale: 5 })
  spentAmount: string;

  @Column({ type: 'date' })
  periodStart: string;

  @Column({ type: 'date' })
  periodEnd: string;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  triggeredAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  readAt?: Date | null;
}
