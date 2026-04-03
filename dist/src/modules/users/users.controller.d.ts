import { UsersService } from './users.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { User } from './entities/user.entity';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(user: User): Promise<import("./dto/user-response.dto").UserResponseDto>;
    updateMe(user: User, dto: UpdateMeDto): Promise<import("./dto/user-response.dto").UserResponseDto>;
    listUsers(page: number, limit: number, search?: string): Promise<import("./dto/paginated-users.dto").PaginatedUsersDto>;
    updateRole(user: User, id: string, dto: UpdateRoleDto): Promise<import("./dto/user-response.dto").UserResponseDto>;
    updateStatus(user: User, id: string, dto: UpdateStatusDto): Promise<import("./dto/user-response.dto").UserResponseDto>;
}
