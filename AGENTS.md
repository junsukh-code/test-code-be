# AGENTS

## Start Here

- This file covers repo-specific rules and decisions only.

## Module Convention

```
src/modules/<feature>/
  entities/            # MikroORM entities
  dto/                 # Request/response DTOs
  guards/              # Feature-specific guards (if any)
  types/               # TypeScript types
  repositories/        # Custom repository (only if em.find/findOne isn't enough)
  <feature>.controller.ts
  <feature>.service.ts
  <feature>.module.ts
```

Optional CQRS directories (only when warranted — see CQRS section below):

```
  commands/            # CQRS command classes
  handlers/            # CQRS command/query handlers
  events/              # Domain events
```

Optional `assemblers/` directory for non-trivial DTO/data-shaping transformations between layers (e.g., request → command, entity → response).

## Key Decisions

These decisions have been made. Do not relitigate without explicit human approval.

| Decision                         | Choice                          | Why                                                                                 |
| -------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------- |
| ORM                              | MikroORM 7                      | Better TypeScript support, unit-of-work pattern, built-in soft delete filters       |
| Password hashing                 | argon2 (OWASP params)           | More resistant to GPU attacks than bcrypt; OWASP recommended                        |
| IDs                              | BigInt (auto-increment)         | Simpler than UUID, better index performance, no collision risk in single-DB         |
| Auth delivery                    | Bearer tokens (no cookies)      | APIs may be consumed by non-browser clients; no CSRF surface                        |
| Token storage (frontend)         | In-memory + refresh rotation    | Most secure for SPAs; nothing persists for XSS to steal                             |
| JWT                              | Separate access/refresh secrets | Prevents refresh tokens from passing access token validation                        |
| Google OAuth handoff             | Auth code exchange              | Industry standard; avoids tokens in URLs                                            |
| Soft delete                      | MikroORM @Filter                | Built-in framework feature; no custom code needed                                   |
| Unique constraints + soft delete | Partial unique indexes          | Hard unique blocks re-creation of soft-deleted records                              |
| CQRS                             | Selective — see section below   | Use for complex orchestration and event-driven flows; skip for simple CRUD          |
| Background jobs                  | BullMQ on dedicated Redis       | noeviction policy protects job integrity                                            |
| Email                            | Async via BullMQ                | Never block a request handler on email delivery                                     |
| Controller unit tests            | Skip — E2E only                 | Controllers are thin delegation; unit tests duplicate E2E without catching new bugs |
| Coverage thresholds              | 90/85/80/90 (stmts/br/fn/ln)    | Enforced in vitest.config.ts; excludes controllers/modules/DTOs (tested via E2E)    |

## Naming Conventions

| What              | Convention                    | Example                                              |
| ----------------- | ----------------------------- | ---------------------------------------------------- |
| Files             | kebab-case                    | `workspace-user-link.entity.ts`                      |
| DTO files         | kebab-case with `.dto`        | `sign-in.dto.ts`, `workspace-response.dto.ts`        |
| Entity files      | kebab-case with `.entity`     | `workspace-user-link.entity.ts`                      |
| Repository files  | kebab-case with `.repository` | `user.repository.ts`                                 |
| Service files     | kebab-case with `.service`    | `auth.service.ts`                                    |
| Controller files  | kebab-case with `.controller` | `auth.controller.ts`                                 |
| Module files      | kebab-case with `.module`     | `auth.module.ts`                                     |
| Guard files       | kebab-case with `.guard`      | `jwt-auth.guard.ts`                                  |
| Provider files    | kebab-case with `.provider`   | `redis-cache.provider.ts`                            |
| Assembler files   | kebab-case with `.assembler`  | `auth.assembler.ts`                                  |
| Constant files    | kebab-case with `.constants`  | `permissions.constants.ts`, `job-names.constants.ts` |
| Classes           | PascalCase                    | `WorkspaceUserLink`                                  |
| DB tables         | snake_case, plural            | `workspace_user_links`                               |
| DB columns        | snake_case                    | `created_at`, `owner_id`                             |
| Entity properties | camelCase                     | `createdAt`, `ownerId`                               |
| Constants         | UPPER_SNAKE_CASE              | `EMAIL_QUEUE`, `SEND_VERIFICATION_EMAIL`             |
| Env vars          | UPPER_SNAKE_CASE              | `JWT_ACCESS_SECRET`, `REDIS_CACHE_URL`               |
| Endpoints         | kebab-case                    | `/v1/auth/sign-in`, `/v1/auth/forgot-password`       |
| Branches          | kebab-case with ticket prefix | `spechub-13/research-phase-3`                        |

## Architecture Rules

For general NestJS architecture patterns (feature modules, thin controllers, DI, transactions, etc.), follow the nestjs best practices. Below are rules specific to this repo:

- **Never return raw entities.** MikroORM entities may contain `hidden: true` fields (like `hashedPassword`) that still serialize in some contexts. Always map to a response shape explicitly.
- **No cross-module internal imports.** Import via module exports only. e.g., `AuthService` may inject `UsersService` (exported by UsersModule), but must never import `UserRepository` directly.
- **Split services by domain, not by size.** A large service that owns one cohesive domain is fine. Split when a service starts owning two unrelated concerns (e.g., auth flows vs. token lifecycle).
- **Assemblers for non-trivial DTO mapping.** Use an `assemblers/` directory when mapping becomes non-trivial (request → command, entity → response, multi-source composition). Name by intent: `AuthAssembler.toSignInResponse()`. Assemblers translate shapes only — no business rules, persistence, or side effects.
- **Use NestJS built-in HTTP exceptions.** Throw `NotFoundException`, `ConflictException`, `UnauthorizedException`, etc. for all request-level errors. Do not create custom exception classes unless the same structured error shape is needed across 3+ modules. Never throw raw `Error`.
- **URI-based API versioning.** All endpoints use `/v1/`, `/v2/` via `@Controller({ path: '...', version: '1' })`. New endpoints default to `v1`. Never add a new version of an endpoint without human approval.
- **Wrap multi-entity writes in a single transaction.** State transitions that must succeed together should be atomic.
- **All outbound email is worker-only.** Request handlers and app services may enqueue email jobs, but only worker consumers may call a mail provider or perform final email delivery.

## CQRS Convention

Use CQRS selectively based on operation complexity. Follow `docs/cqrs-pattern.md` for the canonical triggers, file layout, and the single retained in-code reference example under `src/modules/users/{dto,commands,queries,handlers}`.

## Security Rules (High Level)

- Validate untrusted HTTP input via DTOs + ValidationPipe. For other boundaries such as jobs, events, and external integrations, validate payloads explicitly before handling.
- Email fields always normalized: `toLowerCase().trim()`.
- Never pass session tokens in URLs. One-time tokens in email links are acceptable (short TTL, single use, hashed in DB).
- Rate limit unauthenticated/public endpoints. Don't rate limit authenticated session management.
- Passwords are hashed by the entity lifecycle hook — never hash in services.

## Type Safety

- Avoid `any` and unsafe type assertions in production and test code. Prefer fixing the types.
- If an escape hatch is unavoidable at a boundary (for example DI wiring, third-party typings, or test doubles), isolate it to one cast and add a short comment.
- **Never use `eslint-disable` to bypass type-safety rules.** Fix the root cause instead. If a library returns `any` (e.g., vitest asymmetric matchers), restructure the assertion to avoid the `any` rather than suppressing the lint rule.
- Use `@ts-expect-error` only for documented, intentional type mismatches, with a comment explaining why.
- **Run `npx lint-staged` (or the pre-commit hook) before considering any change complete.** Code that fails lint is not done.

## Testing Convention

**Any code path where a bug would cause data loss, security breach, incorrect access, silent failure, or money/trust impact must have test coverage before shipping.** No exceptions without explicit human waiver.

- **E2E tests** (`test/*.e2e-spec.ts`): Verify behavior through HTTP — correct responses, status codes, side effects, and data isolation between actors.
- **Unit tests** (`src/**/*.spec.ts`): Verify logic in isolation — services with branching, entity lifecycle hooks, guards, worker consumers, assemblers.
- **Rule of thumb:** Orchestration or external boundaries → E2E. Pure logic with inputs/outputs → unit. In doubt → E2E.
- **No controller unit tests.** Controllers are thin delegation — tested via E2E. If a controller grows complex logic, move it to a service and unit test that.
- **Coverage thresholds enforced in `vitest.config.ts`:** 90% stmts, 85% branches, 80% funcs, 90% lines. Exclusions for controllers, modules, DTOs, pure data entities, and delegation services (tested via E2E). Do not lower thresholds without human approval.

### What must be unit tested

- **Security boundaries** (≥95%): guards, password hashing, token validation, permission logic, entity lifecycle hooks handling secrets.
- **Domain logic** (≥90%): service methods with branching, state transitions, CQRS handlers.
- **Integration boundaries** (≥85%): worker consumers, mail/API drivers (mock external calls).
- **Transformations** (≥80%): assemblers, data mappers — especially where data leakage is a risk.
- **Skip (E2E only):** controllers, pure delegation services, modules, config, decorators, data-only entities.

### Coverage checklist for new changes

1. Every `if`/`switch`/`catch`/ternary — test exercises both sides.
2. Every `throw` — a test triggers it and asserts the exception type.
3. Every external call (Redis, DB, queue) — a test verifies correct arguments.
4. Auth/permission code — a test for every way an unauthorized request could slip through.
5. Run `npm run test:coverage` — thresholds pass, changed file meets its tier target.
6. Run `npm run test:e2e` — no regressions.

## When to Ask a Human

**Principle:** Stop and ask before any change that is hard to reverse, affects other developers, or could degrade security or correctness. When in doubt, ask.

Examples:

- Changing a Key Decision from the table above.
- Adding a new external dependency or integration.
- Changing DB schema in a way that's not additive (dropping columns, renaming tables).
- Making a trade-off between security and convenience.
- Shipping a behavior regression (even if it simplifies code).
- Deleting or restructuring a module that other devs might be working on.
- Any change to auth flows, permission logic, or token handling.

## Problem-Solving Approach

- Address underlying causes, not symptoms.
- Prefer maintainable, explainable solutions over clever shortcuts.
- Priority order: security > correctness > simplicity > performance.
- Do not introduce abstractions unless they remove real duplication across 3+ consumers.
- Simplicity first: if 200 lines can become 50, rewrite it.
- For non-functional refactors: preserve existing behavior. No silent regressions.

## Goal-Driven Execution

All work must be outcome-defined, not instruction-defined.

- "Fix the bug" → Reproduce, write failing test, define expected behavior, make it pass, verify no regressions.
- "Improve performance" → Measure baseline, define target, implement, validate with metrics.
- A task is not complete until success criteria are explicit and behavior is verified.

## Must NOT Do

**Principle:** Never ship code that breaks trust (security, data integrity, correctness) or bypasses the team's review process. Every item below is a specific case of this.

- **Commit or push without explicit human approval.** Always show the diff and proposed commit message first. Never run `git commit`, `git push`, or create PRs autonomously.
- Commit secrets, API keys, `.env.local`, or credentials.
- Change DB schema without a migration with reversible `down()`.
- Land code that fails build, lint, or automated tests.
- Use `synchronize: true` in MikroORM.
- Use `process.env` directly — use ConfigService.
- Add compatibility fallbacks for missing schema — fail fast, fix the migration.

## Doc Update Rule

**Principle:** Update this file when the change would cause an agent to produce incorrect, inconsistent, or unsafe code without knowing about it.

Examples:

- New architectural conventions that must be followed consistently.
- New key decisions that shouldn't be relitigated.
- New security constraints or trust boundaries.
- Changes to testing, review, or deployment expectations.

Do NOT document here: feature-specific behavior, available scripts, env vars, or API endpoints — those are derivable from the code or belong in README.md.
