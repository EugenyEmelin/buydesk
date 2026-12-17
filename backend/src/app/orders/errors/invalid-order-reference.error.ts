import { DomainError } from '../../../common/errors/domain.error.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

export class InvalidOrderReferenceError extends DomainError<{
  userId: string;
}> {
  public readonly code = ErrorCode.BAD_REQUEST;

  constructor(
    public readonly userId: string,
    options?: { cause?: unknown },
  ) {
    super(`Referenced user ${userId} does not exist`, {
      cause: options?.cause,
      details: { userId },
    });
  }
}
