"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserResponseDto = void 0;
class UserResponseDto {
    static fromEntity(user) {
        const dto = new UserResponseDto();
        dto.id = user.id.toString();
        dto.email = user.email;
        dto.name = user.name;
        dto.avatarUrl = user.avatarUrl;
        dto.role = user.role;
        dto.isActive = user.isActive;
        dto.createdAt = user.createdAt;
        dto.updatedAt = user.updatedAt;
        return dto;
    }
}
exports.UserResponseDto = UserResponseDto;
//# sourceMappingURL=user-response.dto.js.map