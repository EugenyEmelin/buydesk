/**
 * Базовые параметры постраничного запроса по номеру страницы и лимиту.
 */
export interface OffsetPaginationQuery {
  /** Номер запрашиваемой страницы (начиная с 1). */
  page: number;
  /** Максимальное количество элементов на странице. */
  limit: number;
}

/**
 * Метаданные пагинации на основе смещения/номера страницы (offset/limit).
 */
export interface OffsetPagination {
  /** Текущая страница (начиная с 1). */
  page: number;
  /** Количество элементов на одной странице. */
  limit: number;
  /** Общее количество записей в выборке. */
  total: number;
  /** Общее количество страниц. */
  totalPages: number;
  /** Есть ли следующая страница после текущей. */
  hasNextPage: boolean;
  /** Есть ли предыдущая страница перед текущей. */
  hasPrevPage: boolean;
}

/**
 * Параметры курсорного запроса для больших или потоковых наборов данных.
 */
export interface CursorPaginationQuery {
  /** Максимальное количество элементов в порции. */
  limit: number;
  /** Курсор, с которого нужно продолжить выборку. */
  cursor?: string | null;
}

/**
 * Метаданные курсорной пагинации.
 */
export interface CursorPagination {
  /** Максимальное количество элементов в текущей порции. */
  limit: number;
  /** Курсор для получения следующей порции или null, если элементов больше нет. */
  nextCursor: string | null;
  /** Флаг наличия следующих элементов. */
  hasMore: boolean;
}

export interface BuildOffsetPaginationParams {
  page: number;
  limit: number;
  total: number;
}

export interface BuildCursorPaginationParams {
  limit: number;
  hasMore: boolean;
  nextCursor?: string | null;
}

export interface PaginationOffsetRange {
  skip: number;
  take: number;
}