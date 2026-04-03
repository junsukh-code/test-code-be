"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardDetailDto = exports.ListInBoardDto = exports.CardInBoardDto = exports.BoardResponseDto = void 0;
class BoardResponseDto {
    static fromEntity(board) {
        const dto = new BoardResponseDto();
        dto.id = board.id.toString();
        dto.title = board.title;
        dto.description = board.description;
        dto.ownerId = board.owner.id.toString();
        dto.workspaceId = board.workspace.id.toString();
        dto.createdAt = board.createdAt;
        dto.updatedAt = board.updatedAt;
        return dto;
    }
}
exports.BoardResponseDto = BoardResponseDto;
class CardInBoardDto {
}
exports.CardInBoardDto = CardInBoardDto;
class ListInBoardDto {
}
exports.ListInBoardDto = ListInBoardDto;
class BoardDetailDto extends BoardResponseDto {
}
exports.BoardDetailDto = BoardDetailDto;
//# sourceMappingURL=board-response.dto.js.map