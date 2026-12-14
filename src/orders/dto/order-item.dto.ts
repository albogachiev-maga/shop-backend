import { IsNumber, IsPositive, IsInt } from 'class-validator';

export class OrderItemDto {
  @IsNumber()
  @IsPositive()
  productId: number;

  @IsInt()
  @IsPositive({ message: 'Количество должно быть больше 0' })
  quantity: number;
}