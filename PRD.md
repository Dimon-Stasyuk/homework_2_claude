# PRD: mediateka-api

## Product

A REST API where a person keeps a personal list of books, movies, series and games, and tracks what they plan, are doing and have finished. There is no frontend; clients call the API over HTTP.

The project runs only locally. There is no deployment.

## Users

Each user is one person with one private list. Users never see each other's items.

## Features

- **Account**: register (logs in at once), log in, log out, see the current user. The session lives in an httpOnly cookie.
- **Media list**: create, read, update and delete own items.
- **Listing**: paginated, newest first, with an optional filter by status, an optional filter by type and an optional order by rating (highest or lowest first; items without a rating last).

There are no other features.

## Business rules

### Media item

- An item has a title, a type, a status, an optional rating and a completion date.
- Type is one of `book`, `movie`, `series`, `game`.
- Status is one of `planned`, `in_progress`, `completed`. A new item is `planned` unless the client sends a status.
- Title is 1-100 characters after trimming whitespace.
- Any status can change to any other status.
- Duplicate titles are allowed, also with the same type.

### Rating and completion

- A rating is an integer from 1 to 5.
- Only a completed item has a rating. A rating sent for a non-completed item is rejected with 400.
- When an item leaves `completed`, its rating is cleared.
- A completed item has a completion date (`completedAt`). It stays the same while the item stays completed. Who sets it and what happens to it when the item leaves `completed` are open questions 1 and 5.

### Privacy

- Every media operation works only on the current user's items. Another user's item answers 404, the same as a missing item.

### Accounts and sessions

- Email is unique and stored in lower case.
- Password is at least 8 characters.
- A session lasts 7 days from login. Each login creates a new session.

## Open questions

The product owner has not decided these yet. The current behaviour is listed for each; keep it until a decision is made, and ask before you change it.

1. **`completedAt` after leaving `completed`**: keep or clear? Now: cleared.
2. **Clearing a rating** on a completed item: allowed? Now: not possible (`null` is rejected).
3. **Rating on completion**: required? Now: optional.
4. **PATCH with only `rating`** on a non-completed item: reject, or mark the item completed? Now: 400.
5. **Client-set `completedAt`** (for something finished in the past): allowed? Now: not possible.
6. **Unknown query parameters** on `GET /media`: ignore or reject with 400? Now: ignored.
7. **Next goal** for the product: not defined.
