import { Column, Entity, Index, ManyToOne, OneToMany } from 'typeorm';
import { AppBaseEntity } from '../common/entities/base.entity';
import { User } from '../users/user.entity';
import { Transaction } from '../transactions/transaction.entity';
import { Budget } from '../budgets/entities/budget.entity';

@Entity({ name: 'categories' })
@Index(['userId', 'name'], { unique: true })
export class Category extends AppBaseEntity {
  @Column({ length: 80 })
  name: string;

  @Column({ length: 200, nullable: true })
  description?: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, (user) => user.categories, { onDelete: 'CASCADE' })
  user: User;

  @OneToMany(() => Transaction, (transaction) => transaction.category)
  transactions: Transaction[];

  @OneToMany(() => Budget, (budget) => budget.category)
  budgets: Budget[];
}
