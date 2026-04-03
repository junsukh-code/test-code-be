import { EntityManager } from '@mikro-orm/better-sqlite';
import { User, UserRole } from './entities/user.entity';
import { UserResponseDto } from './dto/user-response.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { PaginatedUsersDto } from './dto/paginated-users.dto';
export declare class UsersService {
    private readonly em;
    constructor(em: EntityManager);
    findById(id: bigint): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    getMe(userId: bigint): Promise<UserResponseDto>;
    updateMe(userId: bigint, dto: UpdateMeDto): Promise<UserResponseDto>;
    listUsers(page: number, limit: number, search?: string): Promise<PaginatedUsersDto>;
    updateRole(adminId: bigint, targetId: bigint, role: UserRole): Promise<UserResponseDto>;
    updateStatus(adminId: bigint, targetId: bigint, isActive: boolean): Promise<UserResponseDto>;
    createUser(data: {
        email: string;
        password: string;
        name: string;
        role?: UserRole;
    }): Promise<User>;
}
