# Spec: Sort the list by rating

## Goal

A user can see their media list ordered by rating, so the items they liked most (or least) come first. The client asks for this order in the `GET /media` request. Without that request, the list keeps its current order: newest first.

## Behaviour

Done when every item below holds.

### Asking for the order

- `GET /media` sorts by rating only when the query has `sort=rating`.
- A request without `sort` returns the same items in the same order as before this feature: newest first.
- `order` sets the direction of the rating order: `order=desc` puts the highest rating first (5 → 1), `order=asc` puts the lowest rating first (1 → 5).
- `sort=rating` without `order` works as `order=desc`.

### Order of the items

- Items with a rating come first, ordered by rating in the requested direction.
- Items without a rating come last, in both directions. This covers `planned` and `in_progress` items and `completed` items with no rating.
- Items with the same rating are ordered newest first, in both directions.
- Items without a rating are ordered newest first among themselves, in both directions.
- The rating order holds across pages: walking all pages returns every item exactly once.

### Effect on the rest of the list

- The rating order changes only the order. It returns the same items, `totalItems` and `totalPages` as the same request without it.
- The response shape stays the same: `items`, `page`, `perPage`, `totalItems`, `totalPages`. The response does not repeat the requested order.
- The rating order combines freely with the `status` filter: the filter picks the items, then the order applies to them.

### Errors

Each case below answers 400 with the normal validation body `{ message, errors }`:

- `sort` with a value other than `rating`.
- `order` with a value other than `desc` or `asc`.
- `sort` or `order` with an empty value: `sort=` or `order=`.
- `sort` or `order` sent more than once in one request, also with the same value.
- A value in another letter case, such as `sort=Rating` or `order=DESC`: only lower case is accepted.
- `order` without `sort=rating`.

Unknown query parameters are still ignored (PRD open question 6).

### Docs

- `PRD.md` lists sorting by rating under Features, as part of Listing.
- `docs/openapi.yaml` describes the `sort` and `order` query parameters of `GET /media`, their allowed values and the default of `order`, the order of items without a rating and of ties, and the 400 cases above.

## Edge cases

- Rating order with `status=planned` or `status=in_progress`: accepted without an error. No item has a rating, so the result is newest first.
- Rating order with `status=completed`: rated items first by rating, then completed items without a rating, newest first.
- Rating order on an empty list: 200 with an empty `items` list.
- Rating order on a page past the last one: 200 with an empty `items` list, as without the order.
- Every item has the same rating: the result is newest first.
- No item has a rating: the result is newest first.
- An item that leaves `completed` loses its rating and moves to the end of the rating order.

## Out of scope

- Sorting by any other field: title, creation date, completion date, type.
- Sorting by more than one field chosen by the client.
- A different default order, such as oldest first.
- Filtering by type: a separate `ROADMAP.md` task.
- Changes to the response shape.
- Changes to the rating and completion rules.
- Decisions on the PRD open questions, including open question 6 (unknown query parameters).
