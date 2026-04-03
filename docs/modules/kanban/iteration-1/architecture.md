# Architecture — Trello-like Kanban Board

## 1. Overview

A fullstack Trello-like kanban application:
- **Backend**: NestJS 11 REST API with MikroORM 7 (SQLite/better-sqlite3), JWT auth (access+refresh), RBAC (ADMIN/MEMBER), seed data
- **Frontend**: Next.js 16 App Router SPA (pure client-side) with Zustand, React Query, Tailwind CSS v4, FSD architecture, drag-and-drop

## 2. Data Model

### Entities
- **User**: id(bigint), email, passwordHash(argon2), name, avatarUrl?, role(ADMIN|MEMBER), isActive, refreshTokenHash?, timestamps, softDelete
- **Board**: id(bigint), title, description?, ownerId(FK→User), timestamps, softDelete
- **BoardMembership**: id(bigint), boardId(FK), userId(FK), createdAt. Unique(board_id,user_id)
- **List**: id(bigint), title, position(int), boardId(FK), timestamps, softDelete
- **Card**: id(bigint), title, description?, position(int), listId(FK), assigneeId?(FK→User), timestamps, softDelete
- **Comment**: id(bigint), content, cardId(FK), authorId(FK→User), timestamps, softDelete

### Position Strategy
Gap-based (multiples of 1000). Rebalance when gaps collapse.

## 3. API Endpoints (/v1/ prefix)

### Auth: POST register, login, refresh, logout
### Users: GET /me, PATCH /me, GET / (admin), PATCH /:id/role (admin), PATCH /:id/status (admin)
### Boards: POST, GET (member's boards; admin sees all), GET /:id (with lists+cards), PATCH /:id, DELETE /:id
### Board Members: POST /:boardId/members, DELETE /:boardId/members/:userId, GET /:boardId/members
### Lists: POST /:boardId/lists, PATCH /:boardId/lists/:id, DELETE, PATCH /:boardId/lists/:id/reorder
### Cards: POST, GET /:id, PATCH, DELETE, PATCH /:boardId/cards/:id/move
### Comments: POST, GET, PATCH, DELETE

## 4. Auth Flow
- Registration/Login → access(15min) + refresh(7d) tokens
- Refresh rotates token, single hash per user
- Frontend stores access in memory (Zustand), refresh in localStorage
- Auto-refresh on 401, redirect to /login on refresh failure

## 5. RBAC
- ADMIN: global access to all resources
- MEMBER: per-board access via BoardMembership
- Guards: JwtAuth, Roles, BoardMember, BoardOwner, CommentAuthor, ActiveUser

## 6. Frontend FSD Architecture
- _shared/: api, ui (minimal kit), lib, i18n, types, config
- _entities/: user, board, list, card, comment
- _features/: auth, board-crud, list-crud, card-crud, card-move, comments, board-members, admin-users, admin-boards
- _widgets/: header, sidebar, kanban-board, card-detail-panel, board-list, user-table, admin-board-table
- app/: (auth)/login+register, (main)/boards+profile+admin

## 7. ADRs
- ADR-001: SQLite with better-sqlite3 (no Docker)
- ADR-002: Single refresh token per user (simple, one session)
- ADR-003: Gap-based position ordering (efficient reorders)
- ADR-004: Pure client-side SPA (no SSR, no server actions)
- ADR-005: @dnd-kit for drag-and-drop
- ADR-006: FSD with strict layer boundaries
- ADR-007: Minimal UI kit bootstrap at @shared/ui
- ADR-008: Clean NestJS module boundaries

## 8. Seed Data
- admin@kanban.com / Admin123! (ADMIN)
- user@kanban.com / User123! (MEMBER)
- Board "Project Alpha" with 3 lists and 5 cards
