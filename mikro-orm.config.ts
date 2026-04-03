import { defineConfig } from '@mikro-orm/better-sqlite';
import { User } from './src/modules/users/entities/user.entity';
import { Board } from './src/modules/boards/entities/board.entity';
import { BoardMembership } from './src/modules/boards/entities/board-membership.entity';
import { List } from './src/modules/lists/entities/list.entity';
import { Card } from './src/modules/cards/entities/card.entity';
import { Comment } from './src/modules/comments/entities/comment.entity';
import { Workspace } from './src/modules/workspaces/entities/workspace.entity';
import { WorkspaceMembership } from './src/modules/workspaces/entities/workspace-membership.entity';
import { Invitation } from './src/modules/invitations/entities/invitation.entity';

export default defineConfig({
  dbName: './dev.db',
  entities: [User, Board, BoardMembership, List, Card, Comment, Workspace, WorkspaceMembership, Invitation],
  debug: false,
});
