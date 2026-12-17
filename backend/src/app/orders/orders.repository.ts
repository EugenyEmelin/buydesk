import { Injectable } from '@nestjs/common';
import { Order, PrismaClient } from '../../generated/prisma/client.js';
import {
  isPrismaForeignKeyError,
  isPrismaRecordNotFoundError,
  PrismaService,
} from '../../infrastructure/database/prisma/index.js';
import { InvalidOrderReferenceError } from './errors/invalid-order-reference.error.js';
import { OrderNotFoundError } from './errors/order-not-found.error.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { PaginatedResult } from '../../common/types/paginated-result.type.js';
import { OrderWithRelations } from './types/orders.types.js';
import { utils } from '../../utils/index.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Injectable()
export class OrdersRepository {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = prismaService.client;
  }

  async findById(id: string): Promise<OrderWithRelations | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        products: true,
        user: true,
      },
    });
  }

  async findAll(
    query: OrdersQueryDto,
  ): Promise<PaginatedResult<OrderWithRelations>> {
    const { skip, take } = utils.pagination.toSkipTake(query);

    const where = {
      userId: query.userId,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: {
          products: true,
          user: true,
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, total };
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    try {
      return await this.prisma.order.create({
        data: {
          total: dto.total,
          userId: dto.userId ?? null,
        },
      });
    } catch (error: unknown) {
      // В схеме Order поле `userId` ссылается на `User(id)`: при несуществующем userId
      // БД вернёт ошибку внешнего ключа (P2003). Переводим её в доменную ошибку,
      // чтобы верхние слои не зависели от деталей схемы и кодов Prisma.
      if (isPrismaForeignKeyError(error)) {
        throw new InvalidOrderReferenceError(dto.userId ?? 'unknown', {
          cause: error,
        });
      }

      // Остальные ошибки БД (например, проблемы подключения или валидации запроса)
      // поднимаем выше — их перехватит `PrismaExceptionFilter` или глобальный фильтр.
      throw error;
    }
  }

  async updateTotal(id: string, dto: UpdateOrderDto): Promise<Order> {
    try {
      return await this.prisma.order.update({
        where: { id },
        data: { dto },
      });
    } catch (error: unknown) {
      // `update` в Prisma выбрасывает P2025, если запись с таким `id` отсутствует.
      // Нормализуем в доменную ошибку, чтобы сервис получил предсказуемый доменный тип.
      if (isPrismaRecordNotFoundError(error)) {
        throw new OrderNotFoundError(id, { cause: error });
      }

      throw error;
    }
  }
}
