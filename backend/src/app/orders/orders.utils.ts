import type { Product, User } from '../../generated/prisma/client.js';
import type {
  OrderProductResponse,
  OrderResponse,
  OrderUserResponse,
} from '@buydesk/shared/domains/orders/orders.types.js';
import { OrderWithRelations } from './types/orders.types.js';

export const ordersUtils = {
  mapProductToResponse(product: Product): OrderProductResponse {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price.toFixed(2),
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  },
  mapUserToResponse(user: User): OrderUserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    }
  },
  mapOneToResponse(order: OrderWithRelations): OrderResponse {
    return {
      id: order.id,
      total: order.total.toFixed(2),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      userId: order.userId,
      user: ordersUtils.mapUserToResponse(order.user),
      products: order.products.map(ordersUtils.mapProductToResponse),
    };
  },
  mapToResponse(orders: OrderWithRelations[]): OrderResponse[] {
    return orders.map((order) => ordersUtils.mapOneToResponse(order));
  },
};