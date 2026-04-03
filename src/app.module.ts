import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MikroOrmMiddleware } from '@mikro-orm/nestjs';
import { BetterSqliteDriver } from '@mikro-orm/better-sqlite';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BoardsModule } from './modules/boards/boards.module';
import { ListsModule } from './modules/lists/lists.module';
import { CardsModule } from './modules/cards/cards.module';
import { CommentsModule } from './modules/comments/comments.module';
import { WorkspacesModule } from './modules/workspaces/workspaces.module';
import { InvitationsModule } from './modules/invitations/invitations.module';
import { DatabaseModule } from './database/database.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { ActiveUserGuard } from './common/guards/active-user.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { User } from './modules/users/entities/user.entity';
import { Board } from './modules/boards/entities/board.entity';
import { BoardMembership } from './modules/boards/entities/board-membership.entity';
import { List } from './modules/lists/entities/list.entity';
import { Card } from './modules/cards/entities/card.entity';
import { Comment } from './modules/comments/entities/comment.entity';
import { Workspace } from './modules/workspaces/entities/workspace.entity';
import { WorkspaceMembership } from './modules/workspaces/entities/workspace-membership.entity';
import { Invitation } from './modules/invitations/entities/invitation.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get<string>('DATABASE_URL', 'file:./dev.db');
        const dbName = dbUrl.startsWith('file:') ? dbUrl.slice(5) : dbUrl;
        return {
          driver: BetterSqliteDriver,
          dbName,
          entities: [User, Board, BoardMembership, List, Card, Comment, Workspace, WorkspaceMembership, Invitation],
          allowGlobalContext: true,
        };
      },
    }),
    AuthModule,
    UsersModule,
    BoardsModule,
    ListsModule,
    CardsModule,
    CommentsModule,
    WorkspacesModule,
    InvitationsModule,
    DatabaseModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ActiveUserGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(MikroOrmMiddleware).forRoutes('*');
  }
}
