import type { Request } from 'express';
import { ResponseMeta } from '@buydesk/shared/api/http/response.types.js';

export type RequestWithId = Request & { id?: string };

export const responseUtils = {
  /**
   * Формирует служебные метаданные HTTP-ответа на основе `requestId` текущего запроса.
   */
  buildMeta(req?: RequestWithId): ResponseMeta {
    const rawHeader = req?.headers['x-request-id'];
    const headerId = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const requestId =
      (typeof headerId === 'string' && headerId.trim().length > 0
        ? headerId.trim()
        : undefined) ?? req?.id;

    return {
      ...(requestId ? { requestId } : {}),
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * Приводит тело `HttpException.getResponse()` (строку, объект NestJS или массив ошибок
   * валидации) к единым полям `message` на русском языке и `details`.
   */
  normalizeException(rawResponse: unknown): {
    message: string;
    details?: Record<string, unknown>;
  } {
    if (typeof rawResponse === 'string') {
      return { message: rawResponse.trim() || 'Ошибка запроса' };
    }

    if (typeof rawResponse === 'object' && rawResponse !== null) {
      const resp = rawResponse as {
        message?: string | string[];
        error?: string;
        details?: Record<string, unknown>;
      };

      if (resp.details && typeof resp.details === 'object') {
        const message = Array.isArray(resp.message)
          ? 'Ошибка валидации входных данных'
          : typeof resp.message === 'string' && resp.message.trim().length > 0
            ? resp.message
            : 'Ошибка валидации входных данных';

        return {
          message,
          details: resp.details,
        };
      }

      // `ValidationPipe` возвращает список ошибок по полям в виде массива строк.
      if (Array.isArray(resp.message)) {
        return {
          message: 'Ошибка валидации входных данных',
          details: { errors: resp.message },
        };
      }

      // Ошибки вроде `ParseUUIDPipe` приходят строкой в `resp.message`.
      if (typeof resp.message === 'string' && resp.message.trim().length > 0) {
        return { message: resp.message };
      }

      if (typeof resp.error === 'string' && resp.error.trim().length > 0) {
        return { message: resp.error };
      }
    }

    return { message: 'Не удалось обработать запрос' };
  },
};