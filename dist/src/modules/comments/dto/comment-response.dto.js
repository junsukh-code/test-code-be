"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentResponseDto = void 0;
class CommentResponseDto {
    static fromEntity(comment) {
        const dto = new CommentResponseDto();
        dto.id = comment.id.toString();
        dto.content = comment.content;
        dto.cardId = comment.card.id.toString();
        dto.authorId = comment.author.id.toString();
        dto.createdAt = comment.createdAt;
        dto.updatedAt = comment.updatedAt;
        return dto;
    }
}
exports.CommentResponseDto = CommentResponseDto;
//# sourceMappingURL=comment-response.dto.js.map