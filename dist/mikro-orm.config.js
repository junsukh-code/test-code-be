"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const user_entity_1 = require("./src/modules/users/entities/user.entity");
const board_entity_1 = require("./src/modules/boards/entities/board.entity");
const board_membership_entity_1 = require("./src/modules/boards/entities/board-membership.entity");
const list_entity_1 = require("./src/modules/lists/entities/list.entity");
const card_entity_1 = require("./src/modules/cards/entities/card.entity");
const comment_entity_1 = require("./src/modules/comments/entities/comment.entity");
const workspace_entity_1 = require("./src/modules/workspaces/entities/workspace.entity");
const workspace_membership_entity_1 = require("./src/modules/workspaces/entities/workspace-membership.entity");
const invitation_entity_1 = require("./src/modules/invitations/entities/invitation.entity");
exports.default = (0, better_sqlite_1.defineConfig)({
    dbName: './dev.db',
    entities: [user_entity_1.User, board_entity_1.Board, board_membership_entity_1.BoardMembership, list_entity_1.List, card_entity_1.Card, comment_entity_1.Comment, workspace_entity_1.Workspace, workspace_membership_entity_1.WorkspaceMembership, invitation_entity_1.Invitation],
    debug: false,
});
//# sourceMappingURL=mikro-orm.config.js.map