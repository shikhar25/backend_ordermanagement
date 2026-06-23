import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ nullable: true })
  description?: string;

  @Column('decimal', { precision: 12, scale: 2 })
  price!: number;

  @Column('int')
  stock!: number;

  @Column()
  category!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
