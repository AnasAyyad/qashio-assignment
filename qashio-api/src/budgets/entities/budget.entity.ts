import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { AppBaseEntity } from '../../common/entities/base.entity';
import { Category } from '../../categories/category.entity';
import { User } from '../../users/user.entity';
import { BudgetPeriod } from '../budget.enums';

@Entity({ name: 'budgets' })
@Index(['userId', 'categoryId', 'currency', 'startDate', 'endDate'], { unique: true })
export class Budget extends AppBaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, (user) => user.budgets, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.budgets, {
    onDelete: 'RESTRICT',
  })
  category: Category;

  @Column({ type: 'decimal', precision: 18, scale: 5 })
  amount: string;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({ type: 'enum', enum: BudgetPeriod })
  period: BudgetPeriod;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;
}
