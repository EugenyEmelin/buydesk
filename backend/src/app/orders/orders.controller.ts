import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { OrdersService } from './orders.service.js';
import type { RequestWithId } from '../../common/http/response.utils.js';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { PaginatedResponse } from '@buydesk/shared/api/http/response.types.js';
import { OffsetPagination } from '@buydesk/shared/pagination/index.js';
import { utils } from '../../utils/index.js';
import { OrderResponse } from '@buydesk/shared/domains/orders/orders.types.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateOrderDto) {
    const order = await this.ordersService.create(dto);
    return { data: order };
  }

  @Get(':id')
  async findById(@Param('id', new ParseUUIDPipe({ version: '7' })) id: string) {
    const order = await this.ordersService.getById(id);
    return { data: utils.orders.mapOneToResponse(order) };
  }

  /**
   * Возвращает постраничный список заказов в обёртке `PaginatedResponse`.
   */
  @Get()
  async findMany(
    @Query() query: OrdersQueryDto,
    @Req() req: RequestWithId,
  ): Promise<PaginatedResponse<OrderResponse, OffsetPagination>> {
    // Сервис возвращает прикладную выборку (`items`) и общее количество записей (`total`),
    // не зная ничего об HTTP-конвертах, заголовках и `requestId`.
    const { items: orders, total } = await this.ordersService.findAll(query);

    const pagination = utils.pagination.buildOffset({
      page: query.page,
      limit: query.limit,
      total,
    });

    return {
      data: utils.orders.mapToResponse(orders),
      pagination,
      meta: utils.response.buildMeta(req),
    };
  }

  @Patch(':id')
  async updateTotal(
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() dto: UpdateOrderDto,
  ) {
    const order = await this.ordersService.updateTotal(id, dto);
    return { data: order };
  }
}
