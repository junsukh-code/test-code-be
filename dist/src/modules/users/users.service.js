"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const user_entity_1 = require("./entities/user.entity");
const user_response_dto_1 = require("./dto/user-response.dto");
let UsersService = class UsersService {
    constructor(em) {
        this.em = em;
    }
    async findById(id) {
        const user = await this.em.findOne(user_entity_1.User, { id }, { filters: ['notDeleted'] });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async findByEmail(email) {
        return this.em.findOne(user_entity_1.User, { email }, { filters: ['notDeleted'] });
    }
    async getMe(userId) {
        const user = await this.findById(userId);
        return user_response_dto_1.UserResponseDto.fromEntity(user);
    }
    async updateMe(userId, dto) {
        const user = await this.findById(userId);
        if (dto.name !== undefined)
            user.name = dto.name;
        if (dto.avatarUrl !== undefined)
            user.avatarUrl = dto.avatarUrl;
        await this.em.flush();
        return user_response_dto_1.UserResponseDto.fromEntity(user);
    }
    async listUsers(page, limit, search) {
        const offset = (page - 1) * limit;
        const whereBase = { deletedAt: null };
        if (search) {
            whereBase['$or'] = [
                { name: { $like: `%${search}%` } },
                { email: { $like: `%${search}%` } },
            ];
        }
        const [users, total] = await this.em.findAndCount(user_entity_1.User, whereBase, {
            limit,
            offset,
            orderBy: { createdAt: 'ASC' },
        });
        return {
            data: users.map((u) => user_response_dto_1.UserResponseDto.fromEntity(u)),
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async updateRole(adminId, targetId, role) {
        if (adminId === targetId) {
            throw new common_1.ForbiddenException('Cannot change your own role');
        }
        const user = await this.findById(targetId);
        user.role = role;
        await this.em.flush();
        return user_response_dto_1.UserResponseDto.fromEntity(user);
    }
    async updateStatus(adminId, targetId, isActive) {
        if (adminId === targetId) {
            throw new common_1.ForbiddenException('Cannot change your own status');
        }
        const user = await this.findById(targetId);
        user.isActive = isActive;
        await this.em.flush();
        return user_response_dto_1.UserResponseDto.fromEntity(user);
    }
    async createUser(data) {
        const normalizedEmail = data.email.toLowerCase().trim();
        const existing = await this.findByEmail(normalizedEmail);
        if (existing)
            throw new common_1.ConflictException('Email already in use');
        const user = new user_entity_1.User();
        user.email = normalizedEmail;
        user.name = data.name;
        user.role = data.role ?? user_entity_1.UserRole.MEMBER;
        user.passwordHash = '__pending__';
        user.setPassword(data.password);
        await this.em.persistAndFlush(user);
        return user;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [better_sqlite_1.EntityManager])
], UsersService);
//# sourceMappingURL=users.service.js.map