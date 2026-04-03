# Acceptance Criteria — Kanban Board

## Auth & Users (P0)

### AC-1: User Registration
- Priority: P0
- [ ] POST /v1/auth/register creates user with argon2 hashed password
- [ ] Email normalized (toLowerCase+trim), unique (409 on duplicate)
- [ ] Password: min 8 chars, 1 upper, 1 lower, 1 number, 1 special
- [ ] New users default to MEMBER role, isActive=true

### AC-2: User Login
- Priority: P0
- [ ] POST /v1/auth/login returns access+refresh tokens for valid credentials
- [ ] Invalid credentials → 401
- [ ] Disabled user → 403

### AC-3: Token Refresh & Logout
- Priority: P0
- [ ] POST /v1/auth/refresh rotates refresh token, returns new pair
- [ ] POST /v1/auth/logout invalidates refresh token

### AC-4: JWT Auth Guard
- Priority: P0
- [ ] Protected endpoints return 401 without valid Bearer token
- [ ] Disabled user's valid token → 403

### AC-5: User Profile
- Priority: P0
- [ ] GET /v1/users/me returns authenticated user DTO
- [ ] PATCH /v1/users/me updates name, avatarUrl

## Kanban Core (P0)

### AC-6: Board CRUD
- Priority: P0
- [ ] POST /v1/boards creates board; creator = owner + first member
- [ ] GET /v1/boards returns only member's boards (admin sees all)
- [ ] PATCH /v1/boards/:id (owner/admin only)
- [ ] DELETE /v1/boards/:id soft-deletes (owner/admin only)

### AC-7: Board Detail
- Priority: P0
- [ ] GET /v1/boards/:id returns board with members, lists (by position), cards (by position)
- [ ] Non-member → 403

### AC-8: Board Membership
- Priority: P0
- [ ] POST/DELETE members (owner/admin only)
- [ ] Cannot add same user twice (409)

### AC-9: List CRUD + Reorder
- Priority: P0
- [ ] POST creates list at end (highest position)
- [ ] PATCH updates title
- [ ] DELETE soft-deletes list + cards
- [ ] PATCH reorder moves list to new position atomically

### AC-10: Card CRUD + Move
- Priority: P0
- [ ] POST creates card at end of list
- [ ] PATCH updates title, description, assigneeId
- [ ] DELETE soft-deletes
- [ ] PATCH move: reorder within list + cross-list moves atomically

### AC-11: Comments
- Priority: P0
- [ ] POST creates comment with authenticated user as author
- [ ] GET lists comments newest first
- [ ] PATCH/DELETE (author/admin only)

### AC-12: Seed Data
- Priority: P0
- [ ] admin@kanban.com / Admin123! (ADMIN)
- [ ] user@kanban.com / User123! (MEMBER)
- [ ] Sample board "Project Alpha" with 3 lists, 5 cards
- [ ] Idempotent (no duplicates on restart)

## Admin Panel (P1)

### AC-13: Admin Users
- Priority: P1
- [ ] GET /v1/users (admin) returns paginated user list with search
- [ ] PATCH /:id/role changes role (cannot self-demote)
- [ ] PATCH /:id/status toggles active (cannot self-disable)

### AC-14: Admin Boards
- Priority: P1
- [ ] Admin sees all boards in GET /v1/boards

## Frontend (P0)

### AC-15: Auth Pages
- Priority: P0
- [ ] Login form at /login, register form at /register
- [ ] Successful auth → redirect to /boards
- [ ] Auto-refresh on 401, redirect to /login on refresh failure

### AC-16: Board List & Kanban View
- Priority: P0
- [ ] /boards shows board grid with create button
- [ ] /boards/:id shows lists as columns with cards
- [ ] Add list/card inline buttons

### AC-17: Drag-and-Drop
- Priority: P0
- [ ] Drag lists to reorder horizontally
- [ ] Drag cards within list and between lists
- [ ] Optimistic updates with rollback on error

### AC-18: Card Detail Panel
- Priority: P0
- [ ] Click card → slide-out panel with title, description, assignee, comments
- [ ] Inline editing for title/description
- [ ] Assignee dropdown (board members)

### AC-19: Admin Frontend
- Priority: P1
- [ ] /admin/users: user table with role/status management
- [ ] /admin/boards: all boards table
- [ ] Non-admin redirected to /boards

### AC-20: README with Credentials
- Priority: P0
- [ ] README.md in both repos with setup instructions and example credentials
