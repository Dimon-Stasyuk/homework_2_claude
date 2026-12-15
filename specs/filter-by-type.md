# Spec: Filter the list by type

## Goal

A user can see only the items of one media type in their list, for example only books. The client asks for this filter in the `GET /media` request. Without that request, the list keeps its current items and order.

## Behaviour

Done when every item below holds.

### Asking for the filter

- `GET /media?type=<type>` returns only the current user's items of that type.
- The allowed values are the media types from `PRD.md`: `book`, `movie`, `series`, `game`.
- One request selects at most one type.
- A request without `type` returns the same items in the same order as before this feature.

### Effect on the rest of the list

- The filter changes only which items the list contains. The order stays as it is without the filter.
- `totalItems` and `totalPages` count only the items of the requested type.
- The response shape stays the same: `items`, `page`, `perPage`, `totalItems`, `totalPages`. The response does not repeat the requested type.
- The filter combines freely with the `status` filter and with `sort=rating` and `order`. For example, `type=book&status=completed&sort=rating` returns completed books, highest rating first.

### Errors

Each case below answers 400 with the normal validation body `{ message, errors }`:

- `type` with a value outside the allowed list, such as `type=comic`.
- `type` with an empty value: `type=`.
- `type` sent more than once in one request, such as `type=book&type=movie`.
- A value in another letter case, such as `type=Book` or `type=BOOK`: only lower case is accepted.
- A value with whitespace around it, such as `type=%20book`: the value is not trimmed.

The error message is the default validation message, the same as for `status` and `sort`.

Unknown query parameters are still ignored (PRD open question 6).

### Docs

- `PRD.md` lists filtering by type under Features, as part of Listing.
- `docs/openapi.yaml` describes the `type` query parameter of `GET /media`, its allowed values, how it combines with `status` and `sort`, and the 400 cases above.

## Edge cases

- No item of the requested type: 200 with an empty `items` list. It is not 404.
- Filter on an empty list: 200 with an empty `items` list.
- Filter on a page past the last one: 200 with an empty `items` list, as without the filter.
- Filter with `status` where no item matches both: 200 with an empty `items` list.
- An item whose type changes through `PATCH` appears only under its new type.
- Another user's items of the same type never appear.

## Out of scope

- More than one type in one request.
- Excluding a type, such as "everything except games".
- Item counts per type.
- Filtering by any other field: title, rating, dates.
- Changes to the list of media types and to the rules of a media item.
- Changes to the response shape.
- Decisions on the PRD open questions, including open question 6 (unknown query parameters).
