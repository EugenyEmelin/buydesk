import { ErrorCode } from './error-codes.js'

export interface ApiErrorContract<
  Details extends Record<string, unknown> = Record<string, unknown>,
> {
  /** Машиночитаемый код для UI, аналитики и других сервисов */
  code: ErrorCode;
  /** Человекочитаемое сообщение (или ключ/fallback для локализации на фронте) */
  message: string;
  /** Идентификатор запроса/трейса для поддержки и отладки */
  requestId?: string;
  /** ISO-метка времени */
  timestamp: string;
  /** Безопасные детали без PII (например, { orderId } или поля ошибок валидации) */
  details?: Details;
}
