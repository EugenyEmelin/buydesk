import { IsInt, IsOptional, IsPositive, IsUUID, Min } from 'class-validator';

export class UpdateOrderDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  total?: number;

  @IsOptional()
  @IsUUID()
  userId?: string;
}
