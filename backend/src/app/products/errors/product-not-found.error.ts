import { DomainError } from '../../../common/errors/domain.error.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

export type ProductNotFoundDetails = {
  productId: string;
} & Record<string, unknown>;

export class ProductNotFoundError extends DomainError<ProductNotFoundDetails> {
  public readonly code = ErrorCode.PRODUCT_NOT_FOUND;

  constructor(
    public readonly productId: string,
    options?: { cause?: unknown; details?: Record<string, unknown> },
  ) {
    super(`Товар ${productId} не найден`, {
      cause: options?.cause,
      details: { productId, ...options?.details },
    });
  }
}
