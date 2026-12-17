import type { ArgumentsHost } from '@nestjs/common';
import type { Request } from 'express';

export const requestUtils = {
  /**
   * Достаёт `requestId` из заголовка `x-request-id` (включая кейс массива заголовков)
   * либо из свойства `id` объекта запроса, если оно проставлено выше по цепочке.
   */
  extractId(host: ArgumentsHost): string | undefined {
    if (host.getType() !== 'http') {
      return undefined;
    }

    const request = host.switchToHttp().getRequest<Request>();
    const rawHeader = request.headers['x-request-id'];
    const headerId = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (typeof headerId === 'string' && headerId.length > 0) {
      return headerId;
    }

    return (request as Request & { id?: string }).id;
  },
};