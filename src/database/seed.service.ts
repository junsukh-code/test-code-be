import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/core';
import { User, UserRole } from '../modules/users/entities/user.entity';
import { Workspace } from '../modules/workspaces/entities/workspace.entity';
import { WorkspaceMembership, WorkspaceRole } from '../modules/workspaces/entities/workspace-membership.entity';
import { Board } from '../modules/boards/entities/board.entity';
import { BoardMembership } from '../modules/boards/entities/board-membership.entity';
import { List } from '../modules/lists/entities/list.entity';
import { Card } from '../modules/cards/entities/card.entity';
import { Comment } from '../modules/comments/entities/comment.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly orm: MikroORM) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    const em = this.orm.em.fork();

    const existingAdmin = await em.findOne(User, { email: 'admin@kanban.com' });
    if (existingAdmin) {
      this.logger.log('Seed data already exists, skipping...');
      return;
    }

    this.logger.log('Seeding database...');

    await em.transactional(async (txEm) => {
      // Create admin user
      const admin = new User();
      admin.email = 'admin@kanban.com';
      admin.name = 'Admin User';
      admin.role = UserRole.ADMIN;
      admin.isActive = true;
      admin.passwordHash = '__pending__';
      admin.setPassword('Admin123!');

      // Create member user
      const member = new User();
      member.email = 'user@kanban.com';
      member.name = 'Regular User';
      member.role = UserRole.MEMBER;
      member.isActive = true;
      member.passwordHash = '__pending__';
      member.setPassword('User123!');

      txEm.persist(admin);
      txEm.persist(member);

      await txEm.flush();

      // Create workspace
      const workspace = new Workspace();
      workspace.name = 'Default Workspace';
      workspace.description = 'The default workspace for all team members';
      workspace.owner = admin;

      txEm.persist(workspace);

      const adminWsMembership = new WorkspaceMembership();
      adminWsMembership.workspace = workspace;
      adminWsMembership.user = admin;
      adminWsMembership.role = WorkspaceRole.OWNER;

      const memberWsMembership = new WorkspaceMembership();
      memberWsMembership.workspace = workspace;
      memberWsMembership.user = member;
      memberWsMembership.role = WorkspaceRole.MEMBER;

      txEm.persist(adminWsMembership);
      txEm.persist(memberWsMembership);

      await txEm.flush();

      // Create board inside workspace
      const board = new Board();
      board.title = 'Project Alpha';
      board.description = 'Main project board';
      board.owner = admin;
      board.workspace = workspace;

      txEm.persist(board);

      const adminMembership = new BoardMembership();
      adminMembership.board = board;
      adminMembership.user = admin;

      const memberMembership = new BoardMembership();
      memberMembership.board = board;
      memberMembership.user = member;

      txEm.persist(adminMembership);
      txEm.persist(memberMembership);

      await txEm.flush();

      // Create lists
      const todoList = new List();
      todoList.title = 'To Do';
      todoList.position = 1000;
      todoList.board = board;

      const inProgressList = new List();
      inProgressList.title = 'In Progress';
      inProgressList.position = 2000;
      inProgressList.board = board;

      const doneList = new List();
      doneList.title = 'Done';
      doneList.position = 3000;
      doneList.board = board;

      txEm.persist(todoList);
      txEm.persist(inProgressList);
      txEm.persist(doneList);

      await txEm.flush();

      // Create cards
      const card1 = new Card();
      card1.title = 'Set up project structure';
      card1.description = 'Initialize repository and configure tooling';
      card1.position = 1000;
      card1.list = todoList;
      card1.assignee = admin;

      const card2 = new Card();
      card2.title = 'Design database schema';
      card2.description = 'Create ERD and define entities';
      card2.position = 2000;
      card2.list = todoList;
      card2.assignee = member;

      const card3 = new Card();
      card3.title = 'Implement auth module';
      card3.description = 'JWT authentication with refresh tokens';
      card3.position = 1000;
      card3.list = inProgressList;
      card3.assignee = admin;

      const card4 = new Card();
      card4.title = 'Create board CRUD';
      card4.description = 'Board creation, listing, and management';
      card4.position = 1000;
      card4.list = doneList;
      card4.assignee = admin;

      const card5 = new Card();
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

      // Create a comment
      const comment = new Comment();
      comment.content = 'This card is nearly complete. Just need final review.';
      comment.card = card3;
      comment.author = admin;

      txEm.persist(comment);

      await txEm.flush();
    });

    this.logger.log('Seeding complete!');
  }
}
