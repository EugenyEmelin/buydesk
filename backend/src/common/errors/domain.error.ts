/*
* Единый базовый класс доменной ошибки — чтобы все бизнес-ошибки имели общий
* контракт: машиночитаемый код (`code`), контекст (`context`/`metadata`)
* для логов и трейсов, а также флаг/признак операционности
*/
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

export abstract class DomainError<
  Details extends Record<string, unknown> = Record<string, unknown>,
> extends Error {
  public abstract readonly code: ErrorCode;
  public readonly details?: Details;

  protected constructor(
    message: string,
    options?: { cause?: unknown; details?: Details },
  ) {
    super(message, { cause: options?.cause });
    this.name = new.target.name;
    this.details = options?.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
