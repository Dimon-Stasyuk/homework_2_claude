# Spec: API documentation

## Goal

A client developer can learn every endpoint of the API and call it from a browser without reading the code. The API is described in `docs/openapi.yaml` (OpenAPI) and shown as a Swagger UI page served by the API itself. The description stays in step with the code.

## Behaviour

Done when every item below holds.

### Pages

- `GET /docs` returns a Swagger UI page that renders `docs/openapi.yaml`.
- `GET /docs/` answers the same as `GET /docs`, or redirects to `/docs`.
- `GET /docs/openapi.yaml` returns the description as YAML.
- The page works without internet access: everything it needs is served by the API.
- Both answer without a session cookie.
- Both answer for every `NODE_ENV` value.
- Both answer wherever the project lives, also under a folder whose name starts with a dot.

### Content of the description

- Every endpoint under `/auth` and `/media` is described: method, path, request body fields, query and path parameters with their rules (type, bounds, default, required), response fields and status codes.
- `/docs` and `/docs/openapi.yaml` are not in the description: they are not endpoints for clients.
- `/media/*` and `GET /auth/me` are described as requiring the `session` cookie, which `POST /auth/register` and `POST /auth/login` set.
- The description states the current behaviour only. It carries no "may change" notes and no references to `PRD.md`. This includes the current answers to the PRD open questions:
  - `completedAt` is cleared when an item leaves `completed`.
  - `rating: null` is rejected with 400.
  - A rating is optional when an item becomes `completed`.
  - PATCH with only `rating` on a non-completed item is rejected with 400.
  - `completedAt` is never accepted in a request body.
  - Unknown query parameters on `GET /media` are ignored.

### Errors

- Each endpoint lists every status code it actually returns.
- 400 is described with the body `{ message, errors }`: `errors` maps a field name to a list of messages, and the key `body` holds problems with the body as a whole.
- 401, 404 and 409 are described with the body `{ message }` and their messages:
  - 401 on `/media/*` and `GET /auth/me`: `Unauthorized`.
  - 401 on `POST /auth/login`: `Invalid email or password`.
  - 404 on `/media/{id}`: `Media item not found`, for a missing item and for another user's item alike.
  - 409 on `POST /auth/register` only: `Email is already taken`.
- 500 is described once, as a response common to all endpoints: `{ "message": "Internal server error" }`.
- Validation examples show the shape with one sample message. The description fixes no exact Zod message texts.

### Try it out

- "Try it out" works for every endpoint.
- Requests go to the same server that serves `/docs`.
- After `POST /auth/login` from the page, calls to `/media` from the page succeed with the `session` cookie the browser stored.
- The page has no "Authorize" button and no token field.
- The example body of `POST /auth/login` is `{ "email": "demo@example.com", "password": "password123" }`, the demo user from `prisma/seed.ts`. Sent unchanged against a seeded database, it returns 200.
- The example body of `POST /auth/register` uses an email other than the demo user's, such as `new-user@example.com`. Sent unchanged against a freshly seeded database, it returns 201.

### Keeping the description current

- The Docs section of `CLAUDE.md` has one line that names `docs/openapi.yaml` in backticks and says to update it in the same commit when any of these changes: a path, a method, a request field, a query or path parameter, a response field, a status code, a documented error message, a completion rule, or the demo user in `prisma/seed.ts`.

- A change that leaves requests and responses as they are (refactoring, logging) needs no update.

## Edge cases

- Another user's media item: documented as 404, the same response as a missing item.
- Malformed JSON body: documented as 400 with the message under `errors.body`.
- Unknown key in a request body: documented as 400, with the key named in `errors`.
- PATCH `/media/{id}` with an empty body: documented as 400.
- `POST /auth/logout` without a valid session: documented as 204, the same as with a valid session.
- Demo user changed in `prisma/seed.ts`: the login example is updated in the same commit. Until then, the example login returns 401.
- Register example sent a second time: answers 409, because the email is now taken.
- An unknown path, including one under `/docs` other than `/docs/` and `/docs/openapi.yaml`: answers `404 Route not found`, which the description leaves out because it is not an endpoint.

## Out of scope

- Generating the description from the Zod schemas: it is written by hand.
- An automatic check that the description matches the code, in tests or in `lint`, `typecheck` or `format:check`.
- Any change to the behaviour of an existing endpoint.
- New endpoints other than `/docs` and `/docs/openapi.yaml`.
- Describing the other `ROADMAP.md` tasks (sort by rating, filter by type): each is described when it is built.
- Tests for `/docs`.
- "Try it out" login with `NODE_ENV=production`: the pages still answer, but login from the page may fail there.
