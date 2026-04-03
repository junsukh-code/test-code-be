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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const users_service_1 = require("../users/users.service");
const user_response_dto_1 = require("../users/dto/user-response.dto");
let AuthService = class AuthService {
    constructor(usersService, jwtService, configService, em) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.em = em;
    }
    async generateTokens(user) {
        const payload = {
            sub: user.id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessSecret = this.configService.get('JWT_ACCESS_SECRET');
        const refreshSecret = this.configService.get('JWT_REFRESH_SECRET');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: accessSecret,
                expiresIn: '15m',
            }),
            this.jwtService.signAsync(payload, {
                secret: refreshSecret,
                expiresIn: '7d',
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async register(dto) {
        const user = await this.usersService.createUser({
            email: dto.email,
            password: dto.password,
            name: dto.name,
        });
        const tokens = await this.generateTokens(user);
        await user.setRefreshToken(tokens.refreshToken);
        await this.em.flush();
        return {
            user: user_response_dto_1.UserResponseDto.fromEntity(user),
            ...tokens,
        };
    }
    async login(dto) {
        const user = await this.usersService.findByEmail(dto.email.toLowerCase().trim());
        if (!user || !(await user.verifyPassword(dto.password))) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new common_1.ForbiddenException('Account is disabled');
        }
        const tokens = await this.generateTokens(user);
        await user.setRefreshToken(tokens.refreshToken);
        await this.em.flush();
        return {
            user: user_response_dto_1.UserResponseDto.fromEntity(user),
            ...tokens,
        };
    }
    async refresh(refreshToken) {
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.usersService.findById(BigInt(payload.sub));
        if (!user || !(await user.verifyRefreshToken(refreshToken))) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const tokens = await this.generateTokens(user);
        await user.setRefreshToken(tokens.refreshToken);
        await this.em.flush();
        return tokens;
    }
    async logout(refreshToken) {
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
        }
        catch {
            return;
        }
        const user = await this.usersService.findById(BigInt(payload.sub)).catch(() => null);
        if (user) {
            user.clearRefreshToken();
            await this.em.flush();
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        config_1.ConfigService,
        better_sqlite_1.EntityManager])
], AuthService);
//# sourceMappingURL=auth.service.js.map