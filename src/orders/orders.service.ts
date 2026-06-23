import { Injectable, BadRequestException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private ordersRepo: Repository<Order>,
    @InjectRepository(Product) private productsRepo: Repository<Product>,
    private dataSource: DataSource,
  ) {}

  async placeOrder(userId: number, dto: CreateOrderDto) {
    // Start transaction
    try {
      return await this.dataSource.transaction(async (manager) => {
        // Load products and validate stock
        const productIds = dto.items.map((i) => i.productId);
        const products = await manager.findByIds(Product, productIds as any);

        if (products.length !== productIds.length) throw new BadRequestException('Invalid product in items');

        // Validate stock
        for (const item of dto.items) {
          const prod = products.find((p) => p.id === item.productId)!;
          if (prod.stock < item.quantity) throw new BadRequestException(`Product ${prod.id} out of stock`);
        }

        // Deduct stock and compute totals
        let total = 0;
        for (const item of dto.items) {
          const prod = products.find((p) => p.id === item.productId)!;
          prod.stock = prod.stock - item.quantity;
          await manager.save(prod);
          total += Number(prod.price) * item.quantity;
        }

        // Create order
        const order = new Order();
        order.user = { id: userId } as User;
        order.totalAmount = total;
        order.status = 'confirmed';
        order.items = dto.items.map((it) => {
          const oi = new OrderItem();
          oi.product = { id: it.productId } as Product;
          oi.quantity = it.quantity;
          oi.unitPrice = Number(products.find((p) => p.id === it.productId)!.price);
          return oi;
        }) as any;

        const saved = await manager.save(order);
        return saved;
      });
    } catch (err) {
      if (err instanceof BadRequestException || err instanceof ForbiddenException) throw err;
      throw new InternalServerErrorException('Failed to place order');
    }
  }

  async listUserOrders(userId: number) {
    try {
      return await this.ordersRepo.find({ where: { user: { id: userId } }, relations: ['items', 'items.product'] });
    } catch (err) {
      throw new InternalServerErrorException('Failed to list orders');
    }
  }

  async getOrder(userId: number, orderId: number) {
    try {
      const o = await this.ordersRepo.findOne({ where: { id: orderId }, relations: ['items', 'items.product', 'user'] });
      if (!o) throw new BadRequestException('Order not found');
      if ((o.user as any).id !== userId) throw new ForbiddenException('Not your order');
      return o;
    } catch (err) {
      if (err instanceof BadRequestException || err instanceof ForbiddenException) throw err;
      throw new InternalServerErrorException('Failed to get order');
    }
  }

  async cancelOrder(userId: number, orderId: number) {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const o = await manager.findOne(Order, { where: { id: orderId }, relations: ['items', 'items.product', 'user'] });
        if (!o) throw new BadRequestException('Order not found');
        if ((o.user as any).id !== userId) throw new ForbiddenException('Not your order');
        if (o.status !== 'pending' && o.status !== 'confirmed') throw new BadRequestException('Order cannot be cancelled');

        if (o.status !== 'pending') throw new BadRequestException('Only pending orders can be cancelled');

        // restore stock
        for (const it of o.items) {
          const prod = await manager.findOne(Product, { where: { id: (it.product as any).id } });
          if (prod) {
            prod.stock = prod.stock + it.quantity;
            await manager.save(prod);
          }
        }

        o.status = 'cancelled';
        await manager.save(o);
        return o;
      });
    } catch (err) {
      if (err instanceof BadRequestException || err instanceof ForbiddenException) throw err;
      throw new InternalServerErrorException('Failed to cancel order');
    }
  }
}