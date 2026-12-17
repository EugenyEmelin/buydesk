// request-id.middleware.ts
import { randomUUID } from 'node:crypto';
import type { NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/**
 * Обеспечивает каждый HTTP-запрос сквозным `requestId`:
 * берёт входящий заголовок `x-request-id` или генерирует новый UUID,
 * сохраняет на объекте запроса и отдаёт в ответном заголовке.
 */
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request & { id?: string }, res: Response, next: NextFunction): void {
    const rawHeader = req.headers['x-request-id'];
    const incomingId = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    const requestId =
      typeof incomingId === 'string' && incomingId.trim().length > 0
        ? incomingId.trim()
        : randomUUID();

    // Сохраняем для фильтров, интерсепторов и контроллеров.
    req.id = requestId;
    res.setHeader('x-request-id', requestId);

    next();
  }
}
