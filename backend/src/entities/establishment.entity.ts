import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Category } from './category.entity';
import { Order } from './order.entity';

@Entity('establishments')
export class Establishment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ unique: true, length: 255 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  acceptingOrders: boolean;

  @Column({ type: 'text', nullable: true })
  openingHours: string;

  @ManyToOne(() => User, (user) => user.establishments)
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column()
  @Index()
  ownerId: string;

  @OneToMany(() => Category, (category) => category.establishment)
  categories: Category[];

  @OneToMany(() => Order, (order) => order.establishment)
  orders: Order[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

