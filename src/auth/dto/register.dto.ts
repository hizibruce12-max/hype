import { IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'Username may contain only letters, numbers, underscores and hyphens' })
  username: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password: string;
}
