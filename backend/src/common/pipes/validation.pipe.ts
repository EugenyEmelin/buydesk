import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { utils } from '../../utils/index.js';
import { ValidationErrorDetails } from '../errors/error.utils.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

export function createValidationPipe(
  validationErrorCode: ErrorCode,
): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (validationErrors: ValidationError[] = []) => {
      const details: ValidationErrorDetails = {
        fields: utils.error.mapValidations(validationErrors),
      };

      return new BadRequestException({
        code: validationErrorCode,
        message: 'Ошибка валидации входных данных',
        details,
      });
    },
  });
}
