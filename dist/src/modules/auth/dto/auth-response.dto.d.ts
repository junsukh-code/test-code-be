import { UserResponseDto } from '../../users/dto/user-response.dto';
export declare class AuthResponseDto {
    user: UserResponseDto;
    accessToken: string;
    refreshToken: string;
}
export declare class RefreshResponseDto {
    accessToken: string;
    refreshToken: string;
}
