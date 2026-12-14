import { IsInt, IsString, Min, Max, IsOptional, MaxLength } from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5, { message: 'Рейтинг от 1 до 5' })
  rating: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}   