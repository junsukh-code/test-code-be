"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardDetailDto = exports.CardResponseDto = void 0;
class CardResponseDto {
    static fromEntity(card) {
        const dto = new CardResponseDto();
        dto.id = card.id.toString();
        dto.title = card.title;
        dto.description = card.description;
        dto.position = card.position;
        dto.listId = card.list.id.toString();
        dto.assigneeId = card.assignee?.id.toString();
        dto.createdAt = card.createdAt;
        dto.updatedAt = card.updatedAt;
        return dto;
    }
}
exports.CardResponseDto = CardResponseDto;
class CardDetailDto extends CardResponseDto {
}
exports.CardDetailDto = CardDetailDto;
//# sourceMappingURL=card-response.dto.js.map