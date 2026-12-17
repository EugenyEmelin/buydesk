import { DomainError } from '../../../common/errors/domain.error.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

export type OrderNotFoundDetails = {
  orderId: string;
} & Record<string, unknown>;

export class OrderNotFoundError extends DomainError<OrderNotFoundDetails> {
  public readonly code = ErrorCode.ORDER_NOT_FOUND;

  constructor(
    public readonly orderId: string,
    options?: { cause?: unknown; details?: Record<string, unknown> },
  ) {
    super(`Заказ ${orderId} не найден`, {
      cause: options?.cause,
      details: { orderId, ...options?.details },
    });
  }
}
