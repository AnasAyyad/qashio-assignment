import { Column, Entity, Index, OneToMany } from 'typeorm';
import { AppBaseEntity } from '../common/entities/base.entity';
import { Category } from '../categories/category.entity';
import { Transaction } from '../transactions/transaction.entity';
import { Budget } from '../budgets/entities/budget.entity';

@Entity({ name: 'users' })
export class User extends AppBaseEntity {
  @Index({ unique: true })
  @Column({ length: 320 })
  email: string;

  @Column({ length: 255, select: false })
  passwordHash: string;

  @Column({ length: 120, nullable: true })
  fullName?: string;

  @OneToMany(() => Category, (category) => category.user)
  categories: Category[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions: Transaction[];

  @OneToMany(() => Budget, (budget) => budget.user)
  budgets: Budget[];
}
