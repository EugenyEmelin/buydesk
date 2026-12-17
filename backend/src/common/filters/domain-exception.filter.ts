import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  type ApiErrorContract,
} from '@buydesk/shared/errors/error.types.js';
import { DomainError } from '../errors/domain.error.js';
import { utils } from '../../utils/index.js';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainError, host: ArgumentsHost): unknown {
    const httpStatus = utils.error.codeToHttpStatus(exception.code);

    const requestId = this.extractRequestId(host);
    const payload: ApiErrorContract = {
      code: exception.code,
      message: exception.message,
      timestamp: new Date().toISOString(),
      ...(requestId ? { requestId } : {}),
      ...(exception.details ? { details: exception.details } : {}),
    };

    this.logDomainError(exception, httpStatus, requestId);

    const hostType = host.getType<string>();

    if (hostType === 'http') {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse<Response>();

      return response.status(httpStatus).json(payload);
    }

    return payload;
  }

  private extractRequestId(host: ArgumentsHost): string | undefined {
    const hostType = host.getType<string>();

    if (hostType === 'http') {
      const request = host.switchToHttp().getRequest<Request>();
      const headerId = request.headers['x-request-id'];
      if (typeof headerId === 'string' && headerId.length > 0) {
        return headerId;
      }
      return (request as Request & { id?: string }).id;
    }

    return undefined;
  }

  private logDomainError(
    exception: DomainError,
    httpStatus: HttpStatus,
    requestId?: string,
  ): void {
    const logMeta = {
      code: exception.code,
      httpStatus,
      requestId,
      details: exception.details,
    };

    if (httpStatus >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        { msg: exception.message, ...logMeta },
        exception.stack,
      );
      return;
    }

    this.logger.warn({ msg: exception.message, ...logMeta });
  }
}
