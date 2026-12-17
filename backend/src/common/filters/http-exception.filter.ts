import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { ApiErrorContract } from '@buydesk/shared/errors/error.types.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';
import { utils } from '../../utils/index.js';

/**
 * Глобальный фильтр для нормализации стандартных HTTP-исключений NestJS
 * (ошибки пайпов вроде `ParseUUIDPipe` и `ValidationPipe`, а также явные `HttpException`)
 * к единому контракту `ApiErrorContract`.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * Точка входа обработки HTTP-исключений.
   * Приводит ответ исключения к единому формату, пишет лог и отправляет ответ клиенту.
   */
  catch(exception: HttpException, host: ArgumentsHost): unknown {
    const status = exception.getStatus();
    const rawResponse = exception.getResponse();
    const requestId = utils.request.extractId(host);

    // Нормализуем сырой ответ NestJS в читаемое сообщение и безопасные детали.
    const { message, details } = utils.response.normalizeException(rawResponse);
    const code = utils.error.httpStatusToCode(status);

    // Собираем единый payload ошибки для согласованности с доменными и БД-ошибками.
    const payload: ApiErrorContract = {
      code,
      message,
      timestamp: new Date().toISOString(),
      ...(requestId ? { requestId } : {}),
      ...(details ? { details } : {}),
    };

    // Разделяем уровень логирования: серверные сбои (5xx) логируем как error со стеком,
    // клиентские ошибки (4xx) — как warn без лишнего шума.
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        {
          msg: 'Ошибка при обработке HTTP-исключения',
          status,
          code,
          requestId,
        },
        exception.stack,
      );
    } else {
      this.logger.warn({
        msg: 'Клиентская HTTP-ошибка',
        status,
        code,
        requestId,
      });
    }

    // Для HTTP-транспорта отдаём статус и JSON, для прочих транспортов возвращаем payload.
    if (host.getType() === 'http') {
      const response = host.switchToHttp().getResponse<Response>();
      return response.status(status).json(payload);
    }

    return payload;
  }
}
