import { IsString, IsNumber, Min, MaxLength, IsOptional, IsPositive } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @IsPositive({ message: 'Цена должна быть больше 0' })
  price: number;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Остаток не может быть отрицательным' })
  stock?: number;
}   