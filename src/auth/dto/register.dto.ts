import { IsEmail, IsString, MinLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Пароль минимум 6 символов' })
  @Matches(/(?=.*\d)(?=.*[a-zA-Z])/, {
    message: 'Пароль должен содержать буквы и цифры',
  })
  password: string;
}