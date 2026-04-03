import { UserResponseDto } from '../../users/dto/user-response.dto';

export class AuthResponseDto {
  user!: UserResponseDto;
  accessToken!: string;
  refreshToken!: string;
}

export class RefreshResponseDto {
  accessToken!: string;
  refreshToken!: string;
}
