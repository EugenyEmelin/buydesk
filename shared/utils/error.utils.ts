import { ErrorCode } from '../errors/error-codes.js'
import { ApiErrorContract } from '../errors/error.types.js'

export interface ErrorToApiContractParams {
  code: ErrorCode;
  message: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

export const errorUtils = {
  /**
  * Маппинг доменной ошибки в единый контракт
  */
  toApiContract(params: ErrorToApiContractParams): ApiErrorContract {
    return {
      code: params.code,
      message: params.message,
      requestId: params.requestId,
      timestamp: new Date().toISOString(),
      ...(params.details ? { details: params.details } : {}),
    };
  }
}