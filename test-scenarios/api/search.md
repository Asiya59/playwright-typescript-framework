# Booking search

[Catalog](../README.md)

A caller looks up booking ids by guest name, by a stay-date window, by both together, by one date on its own, or with no filter at all. Each filter is stricter than a typical search box. A name and a date window sent on the same call both have to match. A last name that two guests share returns both ids. The unfiltered call returns every id the service currently holds. A hyphen, an apostrophe, or an accent is part of the name. Dropping it does not match. One date is not the same rule as a pair: check-in alone is strict, and checkout alone includes the day itself.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| App        | [Restful Booker](https://restful-booker.herokuapp.com)                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Role       | API client                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Specs      | [`booking-search.spec.ts`](../../tests/api/booking-search.spec.ts), [`booking-dates.spec.ts`](../../tests/api/booking-dates.spec.ts), [`booking-ids.spec.ts`](../../tests/api/booking-ids.spec.ts), [`booking-lastname.spec.ts`](../../tests/api/booking-lastname.spec.ts), [`booking-filter.spec.ts`](../../tests/api/booking-filter.spec.ts), [`booking-name.spec.ts`](../../tests/api/booking-name.spec.ts), [`booking-date-one-side.spec.ts`](../../tests/api/booking-date-one-side.spec.ts) |
| Runs on    | The `api` project. No browser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Stories    | 7                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Test cases | 7                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

`GET /booking` returns a list of `{ "bookingid": <number> }`. Name filters are query parameters `firstname` and `lastname`. Date filters are `checkin` and `checkout`. A request can send the name and the dates together. With no query parameters the list is every id. None of these calls needs a token. The bookings these tests create are deleted afterwards.

## US-API-SEARCH-01 Find a booking by the guest name

As an API client,
I want a name search to return a booking only when the name matches exactly,
so that a longer name or a different case does not return the wrong guest.

### Acceptance criteria

1. **Given** a booking whose first and last name are unique, **when** I search by that exact first and last name, **then** the list is only that booking id.
2. **When** I search by that first name alone, **then** the list is still only that id.
3. **When** I search by that first name plus one extra character, with the same last name, **then** the list is empty.
4. **When** I search by the same letters in lower case, **then** the list is empty.

The match is the full string, and it is case-sensitive. The names look like `Filter<10 letters or digits>` and `Guest<the same suffix>`, so this test does not collide with other bookings on the public API, and the lower-case step is a real mismatch.

### Test cases

| ID                | Title                                                    | Type     | Priority | Preconditions                                                                | Steps                                                                                                                                                                                                                                                                                                                                | Expected result                                                                                                                                                                                                        | Automated | Spec                                                                                                                          |
| ----------------- | -------------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-001 | Finds a booking only when the guest name matches exactly | Positive | High     | A demo admin token is available, used only to delete the booking afterwards. | 1. Create a booking with a unique mixed-case first and last name.<br>2. `GET /booking` with that exact first and last name.<br>3. `GET /booking` with that first name only.<br>4. `GET /booking` with the first name plus `x`, and the same last name.<br>5. `GET /booking` with both names in lower case.<br>6. Delete the booking. | Create is status 200. Steps 2 and 3 are status 200 and JSON, and the id list is exactly that one booking id. Step 2's content type contains `application/json`. Steps 4 and 5 are status 200 and the id list is empty. | Yes       | [`booking-search.spec.ts`](../../tests/api/booking-search.spec.ts) `finds a booking only when the guest name matches exactly` |

## US-API-SEARCH-02 Find a booking by the stay dates

As an API client,
I want a date search to return a stay only when it sits strictly inside the window,
so that a window copied from the stay itself is not treated as a match.

### Acceptance criteria

1. **Given** a stay from `2088-04-16` to `2088-04-19`, **when** I search from `2088-04-15` to `2088-04-20`, **then** the id list contains this booking.
2. **When** I search from `2088-04-16` to `2088-04-19` (the stay's own dates), **then** the list does not contain this booking.
3. **When** I search from `2088-03-01` to `2088-03-20`, **then** the list does not contain this booking.

Restful Booker uses strict bounds: check-in must be after the query check-in, and check-out must be before the query check-out. The dates are far enough ahead that the public demo data does not already occupy the window. The list can contain other ids. The test asserts that this id is present or absent. It does not assert that the list has only this id.

### Test cases

| ID                | Title                                                                   | Type | Priority | Preconditions                                                                | Steps                                                                                                                                                                                                                                                                                                        | Expected result                                                                                                                                                     | Automated | Spec                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------- | ---- | -------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| TC-API-SEARCH-002 | Finds a booking only when the stay sits strictly inside the date window | Edge | Medium   | A demo admin token is available, used only to delete the booking afterwards. | 1. Create a booking with check-in `2088-04-16` and check-out `2088-04-19`.<br>2. `GET /booking` with check-in `2088-04-15` and check-out `2088-04-20`.<br>3. `GET /booking` with the stay's own dates.<br>4. `GET /booking` with check-in `2088-03-01` and check-out `2088-03-20`.<br>5. Delete the booking. | Create is status 200. Each search is status 200 and JSON. The first window's id list contains this booking. The stay's own dates do not. The March window does not. | Yes       | [`booking-dates.spec.ts`](../../tests/api/booking-dates.spec.ts) `finds a booking only when the stay sits strictly inside the date window` |

## US-API-SEARCH-03 List every booking id

As an API client,
I want the unfiltered id list to include a booking I just created,
so that a create is visible without guessing the guest name or the stay dates.

### Acceptance criteria

1. **Given** a booking was just created, **when** I `GET /booking` with no first name, last name, or dates, **then** the status is 200, the content type is JSON, every entry matches the booking-id schema, the list has more than one id, and this booking's id is in the list.

The public demo already holds other bookings. The test does not assert an exact count. The booking is deleted afterwards.

### Test cases

| ID                | Title                                            | Type     | Priority | Preconditions                                               | Steps                                       | Expected result                                                                                                                                                          | Automated | Spec                                                                                                            |
| ----------------- | ------------------------------------------------ | -------- | -------- | ----------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-003 | Includes a new booking in the unfiltered id list | Positive | High     | A booking exists. It is deleted after the test. No filters. | 1. `GET /booking` with no query parameters. | Status 200. The content type contains `application/json`. The body matches the booking-id list schema. The list has more than one id, and it includes this booking's id. | Yes       | [`booking-ids.spec.ts`](../../tests/api/booking-ids.spec.ts) `includes a new booking in the unfiltered id list` |

## US-API-SEARCH-04 Find every guest who shares a last name

As an API client,
I want a last-name search to return every booking with that last name,
so that two guests in the same family are both found, and a swapped name is not.

### Acceptance criteria

1. **Given** two bookings share a last name and have different first names, **when** I search by that last name alone, **then** the list is those two booking ids.
2. **When** I search by one of those first names and that last name, **then** the list is only that guest.
3. **When** I search by that first name and a last name with one extra character, **then** the list is empty.

The names look like `Ada<suffix>` and `Bea<suffix>` with last name `Shared<suffix>`. The suffix is 10 letters or digits, so the last name does not collide with other bookings on the public API. The id list is compared after sorting, because the service does not promise an order.

### Test cases

| ID                | Title                                                              | Type     | Priority | Preconditions                                                                 | Steps                                                                                                                                                                                                                                                           | Expected result                                                                                                                                                                                                       | Automated | Spec                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------ | -------- | -------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-004 | Returns every guest who shares a last name, and not a swapped pair | Positive | High     | A demo admin token is available, used only to delete the bookings afterwards. | 1. Create two bookings that share a unique last name.<br>2. `GET /booking` with that last name only.<br>3. `GET /booking` with one first name and that last name.<br>4. `GET /booking` with that first name and a longer last name.<br>5. Delete both bookings. | Both creates are status 200. Step 2 is status 200 and JSON, and the id list is exactly those two ids. Step 3 is status 200 and JSON, and the id list is the one guest. Step 4 is status 200 and the id list is empty. | Yes       | [`booking-lastname.spec.ts`](../../tests/api/booking-lastname.spec.ts) `returns every guest who shares a last name, and not a swapped pair` |

## US-API-SEARCH-05 Find a booking by name and stay dates together

As an API client,
I want a search that sends the guest name and a date window together to require both,
so that a matching name in the wrong month, or the right month with the wrong name, does not return the booking.

### Acceptance criteria

1. **Given** a booking whose name is unique and whose stay is `2094-08-16` to `2094-08-19`, **when** I search by that first and last name from `2094-08-15` to `2094-08-20`, **then** the list is only that booking id.
2. **When** I search by that same name from `2094-08-16` to `2094-08-19` (the stay's own dates), **then** the list is empty. The date window is strict, same as a date-only search.
3. **When** I search that surrounding window with the first name plus one extra character, **then** the list is empty.
4. **When** I search by that name from `2094-07-01` to `2094-07-20`, **then** the list is empty.

The name looks like `Both<10 letters or digits>` and `Stay<the same suffix>`, so another guest in that August window does not satisfy the name filter.

### Test cases

| ID                | Title                                                             | Type     | Priority | Preconditions                                                                | Steps                                                                                                                                                                                                                                                                                                                                                                                                                                               | Expected result                                                                                                                                                 | Automated | Spec                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-005 | Finds a booking only when the name and the date window both match | Positive | High     | A demo admin token is available, used only to delete the booking afterwards. | 1. Create a booking with a unique name and stay `2094-08-16` to `2094-08-19`.<br>2. `GET /booking` with that name and `checkin=2094-08-15` and `checkout=2094-08-20`.<br>3. `GET /booking` with that name and the stay's own dates.<br>4. `GET /booking` with the first name plus `x`, the same last name, and the August window.<br>5. `GET /booking` with that name and `checkin=2094-07-01` and `checkout=2094-07-20`.<br>6. Delete the booking. | Create is status 200. Step 2 is status 200 and JSON, and the id list is exactly that one booking id. Steps 3, 4, and 5 are status 200 and the id list is empty. | Yes       | [`booking-filter.spec.ts`](../../tests/api/booking-filter.spec.ts) `finds a booking only when the name and the date window both match` |

## US-API-SEARCH-06 Match a guest name that uses punctuation or accents

As an API client,
I want a search to treat a hyphen, an apostrophe, or an accent as part of the name,
so that a plain-letter spelling does not return the wrong guest.

### Acceptance criteria

1. **Given** a booking for `Anne-Marie<suffix>` `O'Neil<suffix>`, **when** I create it and read it, **then** both bodies keep the hyphen and the apostrophe. **When** I search that exact name, **then** the list is only that booking id. **When** I search `ONeil<suffix>` instead, **then** the list is empty.
2. **Given** a booking for `Renée<suffix>` `García<suffix>`, **when** I create it and read it, **then** both bodies keep the accents. **When** I search that exact name, **then** the list is only that booking id. **When** I search `Garcia<suffix>` instead, **then** the list is empty.

The suffix is the same 10 letters or digits on every name in the test, so these guests do not collide with other bookings on the public API. The plain last name is the only thing that changes in the miss. The first name stays exact.

### Test cases

| ID                | Title                                                                   | Type | Priority | Preconditions                                                                 | Steps                                                                                                                                                                                                                                                    | Expected result                                                                                                                                                                                                                                                                            | Automated | Spec                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------- | ---- | -------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-006 | Stores punctuation and accents in a guest name and matches them exactly | Edge | Medium   | A demo admin token is available, used only to delete the bookings afterwards. | 1. Create `Anne-Marie<suffix>` `O'Neil<suffix>`.<br>2. Read it.<br>3. Search that exact name.<br>4. Search the same first name with `ONeil<suffix>`.<br>5. Delete it.<br>6. Repeat for `Renée<suffix>` `García<suffix>`, and miss with `Garcia<suffix>`. | Each create is status 200 and JSON, and the created booking equals the input. Each read is status 200 and JSON, and the body equals the input. Each exact search is status 200 and JSON, and the id list is that one booking. Each plain last name is status 200 and the id list is empty. | Yes       | [`booking-name.spec.ts`](../../tests/api/booking-name.spec.ts) `stores punctuation and accents in a guest name and matches them exactly` |

## US-API-SEARCH-07 Match a stay when only one date is sent

As an API client,
I want a check-in on its own, and a checkout on its own, to filter stays,
so that I do not assume a single date uses the same bounds as a date pair.

### Acceptance criteria

1. **Given** one stay from `2124-11-10` to `2124-11-12` and another from `2124-11-20` to `2124-11-25`, **when** I search `checkin=2124-11-09`, **then** both ids are in the list.
2. **When** I search `checkin=2124-11-10`, **then** only the later stay is in the list. Check-in alone requires the stay to start after that day. Checkout is ignored.
3. **When** I search `checkin=2124-11-20`, **then** neither id is in the list.
4. **When** I search `checkout=2124-11-12`, **then** only the earlier stay is in the list. Checkout alone includes a stay that ends on that day. It does not require the stay to end before it.
5. **When** I search `checkout=2124-11-25`, **then** both ids are in the list.

A pair of dates is stricter on both ends. That case is [TC-API-SEARCH-002](#us-api-search-02-find-a-booking-by-the-stay-dates). A checkout query matches every earlier stay on the public service, so this case looks for these two ids and does not require the list to equal them. A check-in that far ahead matches little else. The bookings are deleted afterwards.

### Test cases

| ID                | Title                                                              | Type | Priority | Preconditions                                                                 | Steps                                                                                                                                                                                                                                                                                     | Expected result                                                                                                                                                                                                            | Automated | Spec                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------ | ---- | -------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-SEARCH-007 | Matches one date with a different rule for check-in than check-out | Edge | Medium   | A demo admin token is available, used only to delete the bookings afterwards. | 1. Create the earlier stay and the later stay.<br>2. `GET /booking?checkin=2124-11-09`.<br>3. `GET /booking?checkin=2124-11-10`.<br>4. `GET /booking?checkin=2124-11-20`.<br>5. `GET /booking?checkout=2124-11-12`.<br>6. `GET /booking?checkout=2124-11-25`.<br>7. Delete both bookings. | Each search is status 200 and JSON. Step 2 contains both ids. Step 3 contains the later id and not the earlier id. Step 4 contains neither. Step 5 contains the earlier id and not the later id. Step 6 contains both ids. | Yes       | [`booking-date-one-side.spec.ts`](../../tests/api/booking-date-one-side.spec.ts) `matches one date with a different rule for check-in than check-out` |
