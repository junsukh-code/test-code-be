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
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@mikro-orm/core");
const user_entity_1 = require("../modules/users/entities/user.entity");
const workspace_entity_1 = require("../modules/workspaces/entities/workspace.entity");
const workspace_membership_entity_1 = require("../modules/workspaces/entities/workspace-membership.entity");
const board_entity_1 = require("../modules/boards/entities/board.entity");
const board_membership_entity_1 = require("../modules/boards/entities/board-membership.entity");
const list_entity_1 = require("../modules/lists/entities/list.entity");
const card_entity_1 = require("../modules/cards/entities/card.entity");
const comment_entity_1 = require("../modules/comments/entities/comment.entity");
let SeedService = SeedService_1 = class SeedService {
    constructor(orm) {
        this.orm = orm;
        this.logger = new common_1.Logger(SeedService_1.name);
    }
    async onApplicationBootstrap() {
        await this.seed();
    }
    async seed() {
        const em = this.orm.em.fork();
        const existingAdmin = await em.findOne(user_entity_1.User, { email: 'admin@kanban.com' });
        if (existingAdmin) {
            this.logger.log('Seed data already exists, skipping...');
            return;
        }
        this.logger.log('Seeding database...');
        await em.transactional(async (txEm) => {
            const admin = new user_entity_1.User();
            admin.email = 'admin@kanban.com';
            admin.name = 'Admin User';
            admin.role = user_entity_1.UserRole.ADMIN;
            admin.isActive = true;
            admin.passwordHash = '__pending__';
            admin.setPassword('Admin123!');
            const member = new user_entity_1.User();
            member.email = 'user@kanban.com';
            member.name = 'Regular User';
            member.role = user_entity_1.UserRole.MEMBER;
            member.isActive = true;
            member.passwordHash = '__pending__';
            member.setPassword('User123!');
            txEm.persist(admin);
            txEm.persist(member);
            await txEm.flush();
            const workspace = new workspace_entity_1.Workspace();
            workspace.name = 'Default Workspace';
            workspace.description = 'The default workspace for all team members';
            workspace.owner = admin;
            txEm.persist(workspace);
            const adminWsMembership = new workspace_membership_entity_1.WorkspaceMembership();
            adminWsMembership.workspace = workspace;
            adminWsMembership.user = admin;
            adminWsMembership.role = workspace_membership_entity_1.WorkspaceRole.OWNER;
            const memberWsMembership = new workspace_membership_entity_1.WorkspaceMembership();
            memberWsMembership.workspace = workspace;
            memberWsMembership.user = member;
            memberWsMembership.role = workspace_membership_entity_1.WorkspaceRole.MEMBER;
            txEm.persist(adminWsMembership);
            txEm.persist(memberWsMembership);
            await txEm.flush();
            const board = new board_entity_1.Board();
            board.title = 'Project Alpha';
            board.description = 'Main project board';
            board.owner = admin;
            board.workspace = workspace;
            txEm.persist(board);
            const adminMembership = new board_membership_entity_1.BoardMembership();
            adminMembership.board = board;
            adminMembership.user = admin;
            const memberMembership = new board_membership_entity_1.BoardMembership();
            memberMembership.board = board;
            memberMembership.user = member;
            txEm.persist(adminMembership);
            txEm.persist(memberMembership);
            await txEm.flush();
            const todoList = new list_entity_1.List();
            todoList.title = 'To Do';
            todoList.position = 1000;
            todoList.board = board;
            const inProgressList = new list_entity_1.List();
            inProgressList.title = 'In Progress';
            inProgressList.position = 2000;
            inProgressList.board = board;
            const doneList = new list_entity_1.List();
            doneList.title = 'Done';
            doneList.position = 3000;
            doneList.board = board;
            txEm.persist(todoList);
            txEm.persist(inProgressList);
            txEm.persist(doneList);
            await txEm.flush();
            const card1 = new card_entity_1.Card();
            card1.title = 'Set up project structure';
            card1.description = 'Initialize repository and configure tooling';
            card1.position = 1000;
            card1.list = todoList;
            card1.assignee = admin;
            const card2 = new card_entity_1.Card();
            card2.title = 'Design database schema';
            card2.description = 'Create ERD and define entities';
            card2.position = 2000;
            card2.list = todoList;
            card2.assignee = member;
            const card3 = new card_entity_1.Card();
            card3.title = 'Implement auth module';
            card3.description = 'JWT authentication with refresh tokens';
            card3.position = 1000;
            card3.list = inProgressList;
            card3.assignee = admin;
            const card4 = new card_entity_1.Card();
            card4.title = 'Create board CRUD';
            card4.description = 'Board creation, listing, and management';
            card4.position = 1000;
            card4.list = doneList;
            card4.assignee = admin;
            const card5 = new card_entity_1.Card();
            card5.title = 'Add drag-and-drop';
            card5.description = 'Implement card and list reordering';
            card5.position = 2000;
            card5.list = inProgressList;
            txEm.persist(card1);
            txEm.persist(card2);
            txEm.persist(card3);
            txEm.persist(card4);
            txEm.persist(card5);
            await txEm.flush();
            const comment = new comment_entity_1.Comment();
            comment.content = 'This card is nearly complete. Just need final review.';
            comment.card = card3;
            comment.author = admin;
            txEm.persist(comment);
            await txEm.flush();
        });
        this.logger.log('Seeding complete!');
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.MikroORM])
], SeedService);
//# sourceMappingURL=seed.service.js.map