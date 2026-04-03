import { UserResponseDto } from './user-response.dto';
export declare class PaginatedUsersDto {
    data: UserResponseDto[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
