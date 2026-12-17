import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class OffsetPaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page должно быть целым числом' })
  @Min(1, { message: 'page не может быть меньше 1' })
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit должно быть целым числом' })
  @Min(1, { message: 'limit не может быть меньше 1' })
  @Max(100, { message: 'limit не может быть больше 100' })
  limit = 20;
}
