import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../auth/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateOrderDto, user: User): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const items: OrderItem[] = [];
      let total = 0;

      for (const item of dto.items) {
        const product = await manager.findOne(Product, { where: { id: item.productId } });
        if (!product) {
          throw new NotFoundException(`Товар id=${item.productId} не найден`);
        }
        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Недостаточно "${product.name}" на складе (есть ${product.stock})`,
          );
        }

        product.stock -= item.quantity;
        await manager.save(product);

        total += product.price * item.quantity;

        const orderItem = manager.create(OrderItem, {
          product,
          quantity: item.quantity,
          priceAtPurchase: product.price,
        });
        items.push(orderItem);
      }

      const order = manager.create(Order, { user, items, totalAmount: total });
      return manager.save(order);
    });
  }

  findMyOrders(user: User): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, user: User): Promise<Order> {
    const order = await this.ordersRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Заказ id=${id} не найден`);
    }
    if (order.user.id !== user.id && user.role !== 'admin') {
      throw new BadRequestException('Это не ваш заказ');
    }
    return order;
  }

  async cancel(id: number, user: User): Promise<Order> {
    const order = await this.findOne(id, user);
    if (order.status === 'cancelled') {
      throw new BadRequestException('Заказ уже отменён');
    }

    return this.dataSource.transaction(async (manager) => {
      for (const item of order.items) {
        const product = await manager.findOne(Product, { where: { id: item.product.id } });
        if (product) {
          product.stock += item.quantity;
          await manager.save(product);
        }
      }
      order.status = 'cancelled';
      return manager.save(order);
    });
  }
}