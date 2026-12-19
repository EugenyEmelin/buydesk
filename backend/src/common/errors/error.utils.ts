import { HttpStatus, ValidationError } from '@nestjs/common';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';
import { utils } from '../../utils/index.js';

export interface FieldValidationError {
  field: string;
  messages: string[];
  children?: FieldValidationError[];
}

export interface ValidationErrorDetails extends Record<string, unknown> {
  fields: FieldValidationError[];
}

export const errorUtils = {
  /**
   * Маппинг доменного кода ошибки в HTTP-статус.
   * Для GraphQL статус также прокидывается в extensions.http.status.
   */
  codeToHttpStatus(code: ErrorCode): HttpStatus {
    const ERROR_CODE_TO_HTTP_STATUS: Record<ErrorCode, HttpStatus> = {
      [ErrorCode.INTERNAL_SERVER_ERROR]: HttpStatus.INTERNAL_SERVER_ERROR,
      [ErrorCode.VALIDATION_FAILED]: HttpStatus.BAD_REQUEST,
      [ErrorCode.UNAUTHORIZED]: HttpStatus.UNAUTHORIZED,
      [ErrorCode.FORBIDDEN]: HttpStatus.FORBIDDEN,
      [ErrorCode.NOT_FOUND]: HttpStatus.NOT_FOUND,
      [ErrorCode.CONFLICT]: HttpStatus.CONFLICT,
      [ErrorCode.BAD_REQUEST]: HttpStatus.BAD_REQUEST,
      [ErrorCode.ORDER_NOT_FOUND]: HttpStatus.NOT_FOUND,
      [ErrorCode.PRODUCT_NOT_FOUND]: HttpStatus.NOT_FOUND,
      [ErrorCode.ORDER_INVALID_TRANSITION]: HttpStatus.CONFLICT,
      [ErrorCode.DIGITAL_GOOD_ACCESS_DENIED]: HttpStatus.FORBIDDEN,
    };
    return ERROR_CODE_TO_HTTP_STATUS[code] ?? HttpStatus.INTERNAL_SERVER_ERROR;
  },

  /**
   * Сопоставляет HTTP-статус исключения с доменно-независимым `ErrorCode` из shared-контракта.
   */
  httpStatusToCode(status: number): ErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ErrorCode.BAD_REQUEST;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ErrorCode.CONFLICT;
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return ErrorCode.VALIDATION_FAILED;
      default:
        return status >= HttpStatus.INTERNAL_SERVER_ERROR
          ? ErrorCode.INTERNAL_SERVER_ERROR
          : ErrorCode.BAD_REQUEST;
    }
  },

  mapValidations(
    errors: ValidationError[],
    parentPath = '',
  ): FieldValidationError[] {
    return errors.map((error) => {
      const field = parentPath
        ? `${parentPath}.${error.property}`
        : error.property;
      const messages = error.constraints
        ? Object.values(error.constraints)
        : [];
      const children =
        error.children && error.children.length > 0
          ? utils.error.mapValidations(error.children, field)
          : undefined;

      return {
        field,
        messages,
        ...(children ? { children } : {}),
      };
    });
  },
};