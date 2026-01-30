import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Match } from '../../common/validators/match.decorator';

export class SignUpDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  @Match('password', { message: 'Passwords do not match' })
  confirmPassword: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;
}
