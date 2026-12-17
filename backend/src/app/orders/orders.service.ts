import { Injectable } from '@nestjs/common';
import {
  OrdersRepository,
} from './orders.repository.js';
import type { Order } from '../../generated/prisma/client.js';
import { OrderNotFoundError } from './errors/order-not-found.error.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { PaginatedResult } from '../../common/types/paginated-result.type.js';
import { OrderWithRelations } from './types/orders.types.js';
import { utils } from '../../utils/index.js';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async findAll(
    query: OrdersQueryDto,
  ): Promise<PaginatedResult<OrderWithRelations>> {
    return this.ordersRepository.findAll(query);
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    // Здесь в будущем появятся бизнес-проверки: валидация состава заказа,
    // расчёт итоговой суммы по актуальным ценам, проверка доступности позиций и т.д.
    return this.ordersRepository.create(dto);
  }

  async updateTotal(id: string, dto: UpdateOrderDto): Promise<Order> {
    return this.ordersRepository.updateTotal(id, dto);
  }

  async getById(orderId: string): Promise<OrderWithRelations> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    return order;
  }
}
