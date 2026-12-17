import { OffsetPagination } from '../pagination/index.js'

/**
 * Служебные и контекстные метаданные ответа API
 */
export interface ResponseMeta {
  /** Идентификатор трассировки запроса для корреляции логов и ошибок. */
  requestId?: string;
  /** Временная метка формирования ответа в формате ISO 8601. */
  timestamp?: string;
  /** Некритичные предупреждения для клиента. */
  warnings?: string[];
}

/**
 * Контракт ответа для одного ресурса или результата операции над ним.
 */
export interface SingleResponse<
  T,
  Meta extends ResponseMeta = ResponseMeta,
> {
  /** Полезная нагрузка — целевой объект ответа. */
  data: T;
  /** Дополнительные метаданные ответа. */
  meta?: Meta;
}

/**
 * Контракт ответа для постраничного списка сущностей.
 */
export interface PaginatedResponse<
  T,
  Pagination = OffsetPagination,
  Meta extends ResponseMeta = ResponseMeta,
> {
  /** Массив элементов текущей выборки. */
  data: T[];
  /** Информация о пагинации коллекции. */
  pagination: Pagination;
  /** Дополнительные метаданные ответа (трассировка, предупреждения и т. п.). */
  meta?: Meta;
}