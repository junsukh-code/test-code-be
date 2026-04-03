"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListResponseDto = void 0;
class ListResponseDto {
    static fromEntity(list) {
        const dto = new ListResponseDto();
        dto.id = list.id.toString();
        dto.title = list.title;
        dto.position = list.position;
        dto.boardId = list.board.id.toString();
        dto.createdAt = list.createdAt;
        dto.updatedAt = list.updatedAt;
        return dto;
    }
}
exports.ListResponseDto = ListResponseDto;
//# sourceMappingURL=list-response.dto.js.map