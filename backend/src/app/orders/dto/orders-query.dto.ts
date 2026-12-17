import { OffsetPaginationQueryDto } from '../../../common/dto/offset-pagination-query.dto.js';
import { IsOptional, IsUUID } from 'class-validator';

export class OrdersQueryDto extends OffsetPaginationQueryDto {
  @IsOptional()
  @IsUUID()
  userId?: string;
}