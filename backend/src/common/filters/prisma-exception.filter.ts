import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { ApiErrorContract } from '@buydesk/shared/errors/error.types.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';
import {
  PrismaClientInitializationError,
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
  PrismaClientUnknownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime/client';
import { utils } from '../../utils/index.js';

interface MappedPrismaError {
  httpStatus: HttpStatus;
  code: ErrorCode;
  message: string;
}

/**
 * Глобальный фильтр для перехвата и нормализации необработанных ошибок Prisma.
 *
 * Архитектурная роль:
 * 1. Изолирует слой БД от API-контракта: не допускает утечки кодов Prisma,
 *    SQL-запросов, имён таблиц и внутренних деталей в ответ клиенту.
 * 2. Выступает страховочной сетью для ошибок БД, не перехваченных в репозиториях.
 * 3. Приводит ответ к единому `ApiErrorContract`, согласованному с `DomainExceptionFilter`.
 */
@Catch(
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
  PrismaClientInitializationError,
  PrismaClientRustPanicError,
  PrismaClientUnknownRequestError,
)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): unknown {
    const requestId = utils.request.extractId(host);
    const { httpStatus, code, message } = this.mapPrismaException(exception);

    const payload: ApiErrorContract = {
      code,
      message,
      timestamp: new Date().toISOString(),
      ...(requestId ? { requestId } : {}),
    };

    this.logError(exception, httpStatus, code, requestId);

    if (host.getType() === 'http') {
      const response = host.switchToHttp().getResponse<Response>();
      return response.status(httpStatus).json(payload);
    }

    return payload;
  }

  private mapPrismaException(exception: unknown): MappedPrismaError {
    if (exception instanceof PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          return {
            httpStatus: HttpStatus.CONFLICT,
            code: ErrorCode.CONFLICT,
            message: 'Record already exists and violates unique constraint',
          };

        case 'P2025':
          return {
            httpStatus: HttpStatus.NOT_FOUND,
            code: ErrorCode.NOT_FOUND,
            message: 'Requested record was not found',
          };

        case 'P2003':
          return {
            httpStatus: HttpStatus.BAD_REQUEST,
            code: ErrorCode.BAD_REQUEST,
            message: 'Invalid reference to a related record',
          };

        default:
          return {
            httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            code: ErrorCode.INTERNAL_SERVER_ERROR,
            message: 'Database request failed',
          };
      }
    }

    if (exception instanceof PrismaClientValidationError) {
      return {
        httpStatus: HttpStatus.BAD_REQUEST,
        code: ErrorCode.BAD_REQUEST,
        message: 'Invalid database query parameters',
      };
    }

    return {
      httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Database is temporarily unavailable',
    };
  }

  private logError(
    exception: unknown,
    httpStatus: HttpStatus,
    code: ErrorCode,
    requestId?: string,
  ): void {
    const prismaCode =
      exception instanceof PrismaClientKnownRequestError
        ? exception.code
        : undefined;

    const meta = { code, prismaCode, httpStatus, requestId };

    if (httpStatus >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        { msg: 'Database error occurred', ...meta },
        exception instanceof Error ? exception.stack : undefined,
      );
      return;
    }

    this.logger.warn({ msg: 'Database constraint/query error', ...meta });
  }
}
