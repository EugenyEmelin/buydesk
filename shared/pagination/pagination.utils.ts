import {
  BuildCursorPaginationParams, BuildOffsetPaginationParams,
  CursorPagination,
  OffsetPagination,
  OffsetPaginationQuery, PaginationOffsetRange,
} from './pagination.types.js'

export const paginationUtils = {
  buildOffset(params: BuildOffsetPaginationParams): OffsetPagination {
    const totalPages = params.total === 0 ? 0 : Math.ceil(params.total / params.limit);
    return {
      page: params.page,
      limit: params.limit,
      total: params.total,
      totalPages,
      hasNextPage: params.page < totalPages,
      hasPrevPage: params.page > 1 && totalPages > 0,
    };
  },

  toSkipTake(query: Partial<OffsetPaginationQuery>): PaginationOffsetRange {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    return {
      skip: (page - 1) * limit,
      take: limit,
    };
  },

  buildCursor(params: BuildCursorPaginationParams): CursorPagination {
    return {
      limit: params.limit,
      hasMore: params.hasMore,
      nextCursor: params.hasMore ? (params.nextCursor ?? null) : null,
    };
  }
}