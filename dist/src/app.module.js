"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nestjs_1 = require("@mikro-orm/nestjs");
const nestjs_2 = require("@mikro-orm/nestjs");
const better_sqlite_1 = require("@mikro-orm/better-sqlite");
const core_1 = require("@nestjs/core");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const boards_module_1 = require("./modules/boards/boards.module");
const lists_module_1 = require("./modules/lists/lists.module");
const cards_module_1 = require("./modules/cards/cards.module");
const comments_module_1 = require("./modules/comments/comments.module");
const workspaces_module_1 = require("./modules/workspaces/workspaces.module");
const invitations_module_1 = require("./modules/invitations/invitations.module");
const database_module_1 = require("./database/database.module");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const active_user_guard_1 = require("./common/guards/active-user.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const user_entity_1 = require("./modules/users/entities/user.entity");
const board_entity_1 = require("./modules/boards/entities/board.entity");
const board_membership_entity_1 = require("./modules/boards/entities/board-membership.entity");
const list_entity_1 = require("./modules/lists/entities/list.entity");
const card_entity_1 = require("./modules/cards/entities/card.entity");
const comment_entity_1 = require("./modules/comments/entities/comment.entity");
const workspace_entity_1 = require("./modules/workspaces/entities/workspace.entity");
const workspace_membership_entity_1 = require("./modules/workspaces/entities/workspace-membership.entity");
const invitation_entity_1 = require("./modules/invitations/entities/invitation.entity");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(nestjs_2.MikroOrmMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            nestjs_1.MikroOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const dbUrl = config.get('DATABASE_URL', 'file:./dev.db');
                    const dbName = dbUrl.startsWith('file:') ? dbUrl.slice(5) : dbUrl;
                    return {
                        driver: better_sqlite_1.BetterSqliteDriver,
                        dbName,
                        entities: [user_entity_1.User, board_entity_1.Board, board_membership_entity_1.BoardMembership, list_entity_1.List, card_entity_1.Card, comment_entity_1.Comment, workspace_entity_1.Workspace, workspace_membership_entity_1.WorkspaceMembership, invitation_entity_1.Invitation],
                        allowGlobalContext: true,
                    };
                },
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            boards_module_1.BoardsModule,
            lists_module_1.ListsModule,
            cards_module_1.CardsModule,
            comments_module_1.CommentsModule,
            workspaces_module_1.WorkspacesModule,
            invitations_module_1.InvitationsModule,
            database_module_1.DatabaseModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: active_user_guard_1.ActiveUserGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: roles_guard_1.RolesGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map