# CLAUDE.md

REST API for a personal media list (books, movies, series, games). Express 5, Prisma 7 with SQLite, Zod 4. TypeScript runs directly in Node 24 through type stripping: there is no build step.

## Docs

- `PRD.md`: product, users, features, business rules and open product questions. Read it before you change behaviour of an endpoint, a schema or `src/media/completion-rule.ts`, and before you decide anything it lists as an open question.
- `ROADMAP.md`: planned tasks in priority order. Read it before you choose the next task or start a new feature.
- `docs/openapi.yaml`: OpenAPI description of every endpoint, served as Swagger UI at `/docs`. Update it in the same commit when a path, method, request field, query or path parameter, response field, status code, documented error message, completion rule or the demo user in `prisma/seed.ts` changes.
- `specs/<feature>.md`: behaviour spec of one feature (done-when criteria, edge cases, scope, open questions). Read it before you implement or change that feature.

## Checks

Run all three after every change. All pass on a clean tree.

```sh
npm run lint
npm run typecheck
npm run format:check
```

`format:check` also covers Markdown. Run `npm run format` to fix formatting.

There are no tests and no `test` script yet.

## Git

Commit and push directly to `main`, with no new branches and no pull requests.

## Reuse before you write

Request flow: router → `validate` → `authenticate` → controller → service (Prisma). A new endpoint follows the same layers in `src/<feature>/`.

| Need                             | Use                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| Validate body, query or params   | `validate({ body, query, params })` from `src/middleware/validate.ts`                 |
| Current user in a controller     | `getAuthUser(res)` from `src/middleware/authenticate.ts`                              |
| Require login                    | `authenticate` middleware (already on every `/media` route)                           |
| Session cookie                   | `setSessionCookie`, `clearSessionCookie`, `readSessionToken` in `authenticate.ts`     |
| Hash a token                     | `hashToken` from `src/helpers/hash-token.ts`                                          |
| HTTP error                       | `throw createError(status, message)` from `http-errors`; `errorHandler` formats it    |
| Status, rating and `completedAt` | `applyCompletionRule` from `src/media/completion-rule.ts`                             |
| Media fields in a response       | `mediaSelect` in `src/media/media.service.ts`                                         |
| Media type and status values     | `mediaTypeSchema`, `mediaStatusSchema` in `src/media/media.schema.ts`                 |
| Title and rating rules           | `titleSchema` (module-private), `ratingSchema` in `src/media/media.schema.ts`         |
| Email and password rules         | `registerSchema`, `loginSchema` in `src/auth/auth.schema.ts`                          |
| Env variables                    | `env` from `src/config/env.ts`; add new variables to its schema and to `.env.example` |
| Database client                  | `prisma` from `src/db/prisma.ts`                                                      |
| Logging                          | `logger` from `src/logger.ts` (silent when `NODE_ENV=test`)                           |
| Express app for Supertest        | `app` from `src/app.ts` (`src/server.ts` only calls `listen`)                         |

## Pitfalls

- **Imports** use the `.ts` extension and relative paths, for example `./media.schema.ts`. `erasableSyntaxOnly` is on: write union types and `as const` objects in place of TypeScript `enum`, `namespace` and constructor parameter properties.
- **Validated query and params** live in `res.locals.query` and `res.locals.params`. `req.query` and `req.params` stay raw. The validated body replaces `req.body`.
- **Ownership**: every media query filters by `userId`, and another user's item returns 404. Keep `userId` in every `where`, and use `deleteMany` / `findFirst` with `{ id, userId }`.
- **Completion rule**: write `status`, `rating` and `completedAt` only through `applyCompletionRule`. It throws a `ZodError` for a rating on a non-completed item, so the error has the normal 400 validation shape.
- **Response shape**: select with `mediaSelect` so `userId` stays out of responses.
- **Async errors**: Express 5 forwards rejected promises to `errorHandler`; throw, and leave out `try/catch` + `next(err)`.
- **Body schemas are strict** (`z.strictObject`) and reject unknown keys. `listMediaQuerySchema` is not strict and ignores unknown query keys.
- **Prisma client** is generated into `generated/prisma/` (gitignored) and imported from `generated/prisma/client.ts` and `enums.ts`. After you change `prisma/schema.prisma`, run `npx prisma generate`. Enum columns are plain TEXT in SQLite: only Zod enforces the allowed values.
- **`npm run db:reset` deletes all data** in `dev.db` and reloads the seed. Ask before you run it. The seed fails if the demo user already exists.
- **Vitest** is configured (`vitest.config.ts`) but has no test files. Its global setup deletes `test.db` and runs `prisma migrate deploy` on it.
- **`NODE_ENV`** is read by `src/config/env.ts` (default `development`) and controls `secure` cookies and logging, but is missing from `.env.example`.
