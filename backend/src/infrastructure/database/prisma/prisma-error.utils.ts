import { Prisma } from '../../../generated/prisma/client.js';

/**
 * Стандартные коды ошибок запросов Prisma Client (`PrismaClientKnownRequestError`).
 * Вынесены в константы, чтобы исключить опечатки в строковых литералах.
 */
export const PRISMA_ERROR_CODE = {
  UNIQUE_CONSTRAINT_FAILED: 'P2002',
  FOREIGN_KEY_CONSTRAINT_FAILED: 'P2003',
  RECORD_NOT_FOUND: 'P2025',
} as const;

export type PrismaKnownErrorCode =
  (typeof PRISMA_ERROR_CODE)[keyof typeof PRISMA_ERROR_CODE];

/**
 * Проверяет, является ли ошибка известной ошибкой запроса Prisma (`P2xxx`),
 * опционально сужая до конкретного кода ошибки.
 */
export function isPrismaKnownRequestError(
  error: unknown,
  code?: PrismaKnownErrorCode | string,
): error is Prisma.PrismaClientKnownRequestError {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return false;
  }

  return code === undefined ? true : error.code === code;
}

/**
 * Нарушение уникального ограничения (например, дубль уникального поля).
 */
export function isPrismaUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return isPrismaKnownRequestError(
    error,
    PRISMA_ERROR_CODE.UNIQUE_CONSTRAINT_FAILED,
  );
}

/**
 * Нарушение внешнего ключа (например, ссылка на несуществующий `userId`).
 */
export function isPrismaForeignKeyError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return isPrismaKnownRequestError(
    error,
    PRISMA_ERROR_CODE.FOREIGN_KEY_CONSTRAINT_FAILED,
  );
}

/**
 * Запись не найдена при операции, требующей её существования (`update`, `delete`, `*OrThrow`).
 */
export function isPrismaRecordNotFoundError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return isPrismaKnownRequestError(error, PRISMA_ERROR_CODE.RECORD_NOT_FOUND);
}

/**
 * Ошибка валидации запроса на стороне Prisma Client (неверный тип, обязательное поле и т.д.).
 */
export function isPrismaValidationError(
  error: unknown,
): error is Prisma.PrismaClientValidationError {
  return error instanceof Prisma.PrismaClientValidationError;
}

/**
 * Инфраструктурная ошибка инициализации подключения или падения движка Prisma.
 */
export function isPrismaInfrastructureError(
  error: unknown,
): error is
  Prisma.PrismaClientInitializationError | Prisma.PrismaClientRustPanicError {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  );
}

/**
 * Безопасно извлекает целевые поля (`meta.target`) для `P2002`, если они представлены
 * массивом строк. Используется для внутренних логов/диагностики, не для слепого доверия в UI.
 */
export function extractPrismaTargetFields(
  error: Prisma.PrismaClientKnownRequestError,
): readonly string[] | undefined {
  const meta = error.meta as { target?: unknown } | undefined;
  const target = meta?.target;

  if (!Array.isArray(target)) {
    return undefined;
  }

  const fields = target.filter(
    (item): item is string => typeof item === 'string' && item.length > 0,
  );

  return fields.length > 0 ? fields : undefined;
}
