import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from '@mikro-orm/better-sqlite';
import { User, UserRole } from './entities/user.entity';
import { UserResponseDto } from './dto/user-response.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { PaginatedUsersDto } from './dto/paginated-users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly em: EntityManager) {}

  async findById(id: bigint): Promise<User> {
    const user = await this.em.findOne(User, { id }, { filters: ['notDeleted'] });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.em.findOne(User, { email }, { filters: ['notDeleted'] });
  }

  async getMe(userId: bigint): Promise<UserResponseDto> {
    const user = await this.findById(userId);
    return UserResponseDto.fromEntity(user);
  }

  async updateMe(userId: bigint, dto: UpdateMeDto): Promise<UserResponseDto> {
    const user = await this.findById(userId);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl;
    await this.em.flush();
    return UserResponseDto.fromEntity(user);
  }

  async listUsers(
    page: number,
    limit: number,
    search?: string,
  ): Promise<PaginatedUsersDto> {
    const offset = (page - 1) * limit;
    // Build where clause — using raw object for sqlite compatibility
    const whereBase: Record<string, unknown> = { deletedAt: null };
    if (search) {
      whereBase['$or'] = [
        { name: { $like: `%${search}%` } },
        { email: { $like: `%${search}%` } },
      ];
    }
    const [users, total] = await this.em.findAndCount(
      User,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      whereBase as any,
      {
        limit,
        offset,
        orderBy: { createdAt: 'ASC' },
      },
    );
    return {
      data: users.map((u) => UserResponseDto.fromEntity(u)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateRole(
    adminId: bigint,
    targetId: bigint,
    role: UserRole,
  ): Promise<UserResponseDto> {
    if (adminId === targetId) {
      throw new ForbiddenException('Cannot change your own role');
    }
    const user = await this.findById(targetId);
    user.role = role;
    await this.em.flush();
    return UserResponseDto.fromEntity(user);
  }

  async updateStatus(
    adminId: bigint,
    targetId: bigint,
    isActive: boolean,
  ): Promise<UserResponseDto> {
    if (adminId === targetId) {
      throw new ForbiddenException('Cannot change your own status');
    }
    const user = await this.findById(targetId);
    user.isActive = isActive;
    await this.em.flush();
    return UserResponseDto.fromEntity(user);
  }

  async createUser(data: {
    email: string;
    password: string;
    name: string;
    role?: UserRole;
  }): Promise<User> {
    const normalizedEmail = data.email.toLowerCase().trim();
    const existing = await this.findByEmail(normalizedEmail);
    if (existing) throw new ConflictException('Email already in use');

    const user = new User();
    user.email = normalizedEmail;
    user.name = data.name;
    user.role = data.role ?? UserRole.MEMBER;
    user.passwordHash = '__pending__';
    user.setPassword(data.password);

    await this.em.persistAndFlush(user);
    return user;
  }
}
