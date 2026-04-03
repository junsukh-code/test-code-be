# Kanban Board — Backend

NestJS 11 REST API with MikroORM 7, SQLite, JWT auth (argon2), and RBAC.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | NestJS 11 |
| ORM | MikroORM 6.6 (better-sqlite3) |
| Auth | JWT (access + refresh) with argon2 password hashing |
| Database | SQLite (file-based, no Docker) |
| Validation | class-validator + ValidationPipe |

## Quick Start

```bash
npm install
npm run build
npm run start:dev    # Development with watch mode (port 3000)
```

The database is auto-created on first start with seed data.

## Example Credentials

| Email | Password | Role |
|-------|----------|------|
| `admin@kanban.com` | `Admin123!` | ADMIN |
| `user@kanban.com` | `User123!` | MEMBER |

## API Endpoints

All endpoints under `/v1/` prefix. Auth via `Authorization: Bearer <token>`.

### Auth
```
POST /v1/auth/register   { email, password, name }
POST /v1/auth/login      { email, password }
POST /v1/auth/refresh    { refreshToken }
POST /v1/auth/logout     { refreshToken }
```

### Users
```
GET    /v1/users/me           # Current user profile
PATCH  /v1/users/me           { name?, avatarUrl? }
GET    /v1/users              # Admin: paginated user list (?page&limit&search)
PATCH  /v1/users/:id/role     { role: 'ADMIN'|'MEMBER' }  # Admin only
PATCH  /v1/users/:id/status   { isActive: boolean }       # Admin only
```

### Boards
```
POST   /v1/boards             { title, description? }
GET    /v1/boards             # Member's boards (admin sees all)
GET    /v1/boards/:id         # Full detail with members, lists, cards
PATCH  /v1/boards/:id         { title?, description? }  # Owner/admin
DELETE /v1/boards/:id         # Owner/admin
```

### Board Members
```
POST   /v1/boards/:boardId/members        { userId }  # Owner/admin
DELETE /v1/boards/:boardId/members/:userId             # Owner/admin
GET    /v1/boards/:boardId/members
```

### Lists
```
POST   /v1/boards/:boardId/lists           { title }
PATCH  /v1/boards/:boardId/lists/:id       { title }
DELETE /v1/boards/:boardId/lists/:id
PATCH  /v1/boards/:boardId/lists/:id/reorder { position }
```

### Cards
```
POST   /v1/boards/:boardId/lists/:listId/cards  { title, description?, assigneeId? }
GET    /v1/boards/:boardId/cards/:id
PATCH  /v1/boards/:boardId/cards/:id             { title?, description?, assigneeId? }
DELETE /v1/boards/:boardId/cards/:id
PATCH  /v1/boards/:boardId/cards/:id/move        { listId, position }
```

### Comments
```
POST   /v1/boards/:boardId/cards/:cardId/comments  { content }
GET    /v1/boards/:boardId/cards/:cardId/comments
PATCH  /v1/boards/:boardId/comments/:id             { content }  # Author/admin
DELETE /v1/boards/:boardId/comments/:id                           # Author/admin
```

## Architecture

```
src/
├── common/          # Decorators, guards (JWT, Roles, BoardMember, ActiveUser)
├── database/        # MikroORM config, seed service
└── modules/
    ├── auth/        # Register, login, refresh, logout
    ├── users/       # Profile, admin user management
    ├── boards/      # Board CRUD + membership
    ├── lists/       # List CRUD + reorder
    ├── cards/       # Card CRUD + move
    └── comments/    # Comment CRUD
```

## Environment Variables

See `.env` for defaults. Key vars:
- `DATABASE_URL` — SQLite file path
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — set in .env
