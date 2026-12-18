# Booking records

[Catalog](../README.md)

A caller creates a booking, reads it back, replaces it, changes one field, and deletes it. The other cases cover a body that is not a booking, a full update that is missing fields, an id that does not exist, an id that is not a plain positive integer, an additional-needs value that is an empty string, and a create whose body is XML. Deleting one of two bookings removes only that id. The other booking still reads back, and a search for the deleted guest is empty.

Authorization failures on these same routes are in [Authentication](auth.md). Search is in [Booking search](search.md). Odd field rules (price, dates, deposit, XML) are in [Booking field rules](field-rules.md).

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [Restful Booker](https://restful-booker.herokuapp.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Role       | API client                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Specs      | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts), [`booking-needs.spec.ts`](../../tests/api/booking-needs.spec.ts), [`booking-put.spec.ts`](../../tests/api/booking-put.spec.ts), [`booking-missing.spec.ts`](../../tests/api/booking-missing.spec.ts), [`booking-invalid.spec.ts`](../../tests/api/booking-invalid.spec.ts), [`booking-empty-needs.spec.ts`](../../tests/api/booking-empty-needs.spec.ts), [`booking-xml.spec.ts`](../../tests/api/booking-xml.spec.ts), [`booking-id-path.spec.ts`](../../tests/api/booking-id-path.spec.ts), [`booking-delete-pair.spec.ts`](../../tests/api/booking-delete-pair.spec.ts) |
| Runs on    | The `api` project. No browser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Stories    | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Test cases | 14                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

A booking body has `firstname`, `lastname`, `totalprice`, `depositpaid`, `bookingdates.checkin`, `bookingdates.checkout`, and an optional `additionalneeds`. `buildBooking()` fills those with faker data unless a test overrides a field. Dates are `yyyy-mm-dd`.

Creates return **200**, not 201. Deletes return **201** and the plain text `Created`. Reads of a missing id return **404** and `Not Found`. A write to a missing id returns **405**, not 404.

Cases that need a token use the demo admin token. The `booking` fixture creates a booking and deletes it after the test, including when the test fails. Cases that create their own booking delete it themselves.

## US-API-BOOK-01 Create a booking and read it back

As an API client,
I want to create a booking and read the same fields back,
so that I know the service stored what I sent.

### Acceptance criteria

1. **Given** a complete booking body, **when** I `POST /booking`, **then** the status is 200 and `booking` in the response equals the body I sent.
2. **Given** that booking id, **when** I `GET /booking/:id`, **then** the status is 200 and the body equals the body I sent.
3. **Given** a booking body that omits `additionalneeds`, **when** I create it and read it, **then** the field is absent. **When** I `PATCH` `additionalneeds` to `Late checkout`, **then** that field is stored and the other fields stay as they were.

Leaving `additionalneeds` off is a different request from sending an empty string. The empty string is [TC-API-BOOK-011](#us-api-book-05-store-an-empty-additional-needs-string).

### Test cases

| ID              | Title                                                     | Type     | Priority | Preconditions                                                                | Steps                                                                                                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                | Automated      | Spec                                                                                                                         |
| --------------- | --------------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-001 | Creates a booking                                         | Positive | High     | A demo admin token is available, used only to delete the booking afterwards. | 1. `POST /booking` with a generated booking.<br>2. Delete that booking.                                                                                                                                                                                             | Status 200. The response matches the create schema, and `booking` equals the body that was sent.                                                                                                                                                               | Yes (`@smoke`) | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `creates a booking`                                                   |
| TC-API-BOOK-002 | Returns the booking that was created                      | Positive | High     | A booking was created for this test and will be deleted afterwards.          | 1. `GET /booking/:id` for that booking.                                                                                                                                                                                                                             | Status 200. The body matches the booking schema and equals the body that was created.                                                                                                                                                                          | Yes            | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `returns the booking that was created`                                |
| TC-API-BOOK-003 | Stores a booking with no additional needs, then adds them | Positive | Medium   | A demo admin token is available.                                             | 1. `POST /booking` with a generated booking that has no `additionalneeds` field.<br>2. `GET /booking/:id`.<br>3. `PATCH /booking/:id` with `{ "additionalneeds": "Late checkout" }` and the admin cookie.<br>4. `GET /booking/:id` again.<br>5. Delete the booking. | Create and the first read are status 200 and JSON. `additionalneeds` is absent, and the rest equals what was sent. The patch is status 200 and JSON. The patched body and the second read equal the original fields plus `additionalneeds` of `Late checkout`. | Yes            | [`booking-needs.spec.ts`](../../tests/api/booking-needs.spec.ts) `stores a booking with no additional needs, then adds them` |

## US-API-BOOK-02 Replace a booking, or change one field

As an API client,
I want a full update to replace the booking and a partial update to change only what I sent,
so that I do not wipe fields I meant to keep.

### Acceptance criteria

1. **Given** a booking exists, **when** I `PUT` a different complete booking with the admin cookie, **then** the response and a later read both equal the replacement.
2. **Given** a booking exists, **when** I `PATCH` only `{ "firstname": "UpdatedOnly" }`, **then** the first name is `UpdatedOnly` and the last name, total price, deposit flag, and dates are unchanged.
3. **Given** a booking exists, **when** I `PUT` only `{ "firstname": "OnlyAName" }`, **then** the status is 400, the body is `Bad Request`, and a later read still equals the original booking.

`PUT` replaces the whole booking. A single field is not a booking. `PATCH` is the call that is allowed to send one field.

### Test cases

| ID              | Title                                                | Type     | Priority | Preconditions                                      | Steps                                                                                                         | Expected result                                                                                                                                           | Automated | Spec                                                                                                                |
| --------------- | ---------------------------------------------------- | -------- | -------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-004 | Replaces a booking with PUT                          | Positive | High     | A booking exists. A demo admin token is available. | 1. `PUT /booking/:id` with a new generated booking and the admin cookie.<br>2. `GET /booking/:id`.            | Both calls are status 200. Both bodies match the booking schema and equal the replacement.                                                                | Yes       | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `replaces a booking with PUT`                                |
| TC-API-BOOK-005 | Changes only the fields sent with PATCH              | Positive | High     | A booking exists. A demo admin token is available. | 1. `PATCH /booking/:id` with `{ "firstname": "UpdatedOnly" }` and the admin cookie.<br>2. `GET /booking/:id`. | Both calls are status 200. The read has first name `UpdatedOnly`. Last name, total price, deposit flag, and booking dates equal the original.             | Yes       | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `changes only the fields sent with PATCH`                    |
| TC-API-BOOK-006 | Rejects a full update that is missing booking fields | Negative | High     | A booking exists. A demo admin token is available. | 1. `PUT /booking/:id` with `{ "firstname": "OnlyAName" }` and the admin cookie.<br>2. `GET /booking/:id`.     | The update is status 400, content type `text/plain`, body `Bad Request`. The read is status 200 and JSON, and the body still equals the original booking. | Yes       | [`booking-put.spec.ts`](../../tests/api/booking-put.spec.ts) `rejects a full update that is missing booking fields` |

## US-API-BOOK-03 Delete a booking

As an API client,
I want a deleted booking to be gone on the next read,
so that I know the delete was stored.

### Acceptance criteria

1. **Given** I created a booking, **when** I delete it with the admin cookie, **then** the delete status is 201 and the body is `Created`. **When** I read that id, **then** the status is 404 and the body is `Not Found`.

### Test cases

| ID              | Title             | Type     | Priority | Preconditions                    | Steps                                                                                                                     | Expected result                                                                                                           | Automated | Spec                                                                       |
| --------------- | ----------------- | -------- | -------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------- |
| TC-API-BOOK-007 | Deletes a booking | Positive | High     | A demo admin token is available. | 1. `POST /booking` with a generated booking.<br>2. `DELETE /booking/:id` with the admin cookie.<br>3. `GET /booking/:id`. | Create is status 200. Delete is status 201 and the body is `Created`. The read is status 404 and the body is `Not Found`. | Yes       | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `deletes a booking` |

## US-API-BOOK-04 Handle a missing id and a bad create

As an API client,
I want a missing booking and a bad create body to fail in a way I can assert,
so that I do not treat those calls as a successful write.

### Acceptance criteria

1. **Given** no booking uses id `999999999`, **when** I `GET` it, **then** the status is 404 and the body is `Not Found`.
2. **Given** no booking uses id `888888888`, **when** I `PUT`, `PATCH`, or `DELETE` it with the admin cookie, **then** each call is 405 `text/plain` `Method Not Allowed`. **When** I `GET` it, **then** it is still 404 `Not Found`.
3. **Given** I `POST /booking` with the text `{not json`, **then** the status is 400 and the body is `Bad Request`. **Given** I post `{}`, **then** the status is 500 and the body is `Internal Server Error`.

A missing field on create is not a 400 on this API. The server fails the create with 500. A write to an id that is not there is not a 404. The server answers 405.

### Test cases

| ID              | Title                                                 | Type     | Priority | Preconditions                                                                                  | Steps                                                                                                                                                                                    | Expected result                                                                                                                                             | Automated | Spec                                                                                                                         |
| --------------- | ----------------------------------------------------- | -------- | -------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-008 | Returns 404 for a booking that does not exist         | Negative | High     | Id `999999999` is not a booking this suite created.                                            | 1. `GET /booking/999999999`.                                                                                                                                                             | Status 404. The body is `Not Found`.                                                                                                                        | Yes       | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `returns 404 for a booking that does not exist`                       |
| TC-API-BOOK-009 | Rejects a write to a booking id that does not exist   | Negative | High     | A demo admin token is available. Id `888888888` is far above the ids the public demo is using. | 1. `PUT /booking/888888888` with a generated booking and the admin cookie.<br>2. `PATCH` that id with `{ "firstname": "ShouldNotCreate" }`.<br>3. `DELETE` that id.<br>4. `GET` that id. | The three writes are status 405, content type `text/plain`, body `Method Not Allowed`. The read is status 404, content type `text/plain`, body `Not Found`. | Yes       | [`booking-missing.spec.ts`](../../tests/api/booking-missing.spec.ts) `rejects a write to a booking id that does not exist`   |
| TC-API-BOOK-010 | Rejects a booking body that is not a complete booking | Negative | High     | No token is required for create.                                                               | 1. `POST /booking` with the text `{not json`.<br>2. `POST /booking` with `{}`.                                                                                                           | Step 1 is status 400, content type `text/plain`, body `Bad Request`. Step 2 is status 500, content type `text/plain`, body `Internal Server Error`.         | Yes       | [`booking-invalid.spec.ts`](../../tests/api/booking-invalid.spec.ts) `rejects a booking body that is not a complete booking` |

## US-API-BOOK-05 Store an empty additional needs string

As an API client,
I want an empty `additionalneeds` string to be stored as an empty string,
so that I do not confuse it with a booking that left the field out.

### Acceptance criteria

1. **Given** a booking whose `additionalneeds` is `""`, **when** I create it and read it back, **then** both bodies include `additionalneeds` as an empty string, and the other fields equal what I sent.

[TC-API-BOOK-003](#us-api-book-01-create-a-booking-and-read-it-back) omits the field. The created booking then has no `additionalneeds` property. This case sends the key with an empty string. Create is 200, and the body is JSON.

### Test cases

| ID              | Title                                   | Type | Priority | Preconditions                                                     | Steps                                                                                             | Expected result                                                                                                                                                                                          | Automated | Spec                                                                                                                   |
| --------------- | --------------------------------------- | ---- | -------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-011 | Stores an empty additional needs string | Edge | Medium   | A demo admin token is available, used only to delete the booking. | 1. Create a booking with `additionalneeds` set to `""`.<br>2. Read that booking.<br>3. Delete it. | Create is status 200 and JSON. `additionalneeds` on the created booking is `""`, and the booking equals the input. The read is status 200 and JSON, and the body equals that same input, including `""`. | Yes       | [`booking-empty-needs.spec.ts`](../../tests/api/booking-empty-needs.spec.ts) `stores an empty additional needs string` |

## US-API-BOOK-06 Create a booking from text/xml

As an API client,
I want a booking I send as `text/xml` to be stored, and the other XML content types to be refused,
so that I do not treat every XML header as the same request.

### Acceptance criteria

1. **Given** a complete booking as XML with `Content-Type: text/xml`, **when** I create it, **then** the status is 200, the body is JSON, and `booking` equals the fields I sent. A later read returns that same booking.
2. **Given** the same shape of XML with `Content-Type: application/xml`, **then** the status is 500, the body is `Internal Server Error`, and a name search does not find a booking.
3. **Given** that XML with `Content-Type: text/plain`, **then** the result is the same refusal, and nothing is stored.

Asking to _read_ a booking as `text/xml` is a different call. That `Accept` header is refused with 418. See [US-API-RULES-05](field-rules.md). This case is the create, and `text/xml` is the content type that works. The names are `Xml<10 letters or digits>`, `NoXml<the same suffix>`, and `Plain<the same suffix>`, with last name `Header`, so the refused calls cannot collide with a booking this test stored.

### Test cases

| ID              | Title                                                          | Type | Priority | Preconditions                                                     | Steps                                                                                                                                                                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                                                                                         | Automated | Spec                                                                                                                          |
| --------------- | -------------------------------------------------------------- | ---- | -------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-012 | Stores a booking from text/xml and rejects other content types | Edge | Medium   | A demo admin token is available, used only to delete the booking. | 1. `POST /booking` with `Content-Type: text/xml` and a complete booking.<br>2. Read that booking as JSON.<br>3. `POST` the same shape of XML as `application/xml`, with a different first name.<br>4. Search for that first name.<br>5. Repeat steps 3 and 4 with `Content-Type: text/plain`.<br>6. Delete the booking from step 1. | The `text/xml` create is status 200 and JSON, and the booking equals the fields that were sent. The read is status 200 and JSON, and the body equals those fields. `application/xml` and `text/plain` are each status 500, content type `text/plain`, body `Internal Server Error`. Each of those name searches is status 200 and the id list is empty. | Yes       | [`booking-xml.spec.ts`](../../tests/api/booking-xml.spec.ts) `stores a booking from text/xml and rejects other content types` |

## US-API-BOOK-07 Read a booking when the id has a suffix

As an API client,
I want a read to follow the leading digits of an id, and to miss an id that is not a positive integer,
so that a suffix is not mistaken for a different booking.

### Acceptance criteria

1. **Given** a booking exists, **when** I `GET /booking/<id>.5` and `GET /booking/<id>abc`, **then** both are status 200 and JSON, and both bodies equal that booking.
2. **When** I `GET /booking/0`, `GET /booking/-1`, and `GET /booking/abc`, **then** each is status 404, content type `text/plain`, and the body is `Not Found`.

The server keeps a leading integer and ignores the rest of the path segment, the same way `parseInt` does. A missing positive integer such as `999999999` is [TC-API-BOOK-008](#us-api-book-04-handle-a-missing-id-and-a-bad-create). Zero, a negative, and a word are not that case. They never name a booking.

### Test cases

| ID              | Title                                                                | Type | Priority | Preconditions                                   | Steps                                                                                                                              | Expected result                                                                                                                                                      | Automated | Spec                                                                                                                                        |
| --------------- | -------------------------------------------------------------------- | ---- | -------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-013 | Reads a suffixed booking id and rejects zero, a negative, and a word | Edge | Medium   | A booking exists. It is deleted after the test. | 1. `GET /booking/<id>.5`.<br>2. `GET /booking/<id>abc`.<br>3. `GET /booking/0`.<br>4. `GET /booking/-1`.<br>5. `GET /booking/abc`. | The two suffixed reads are status 200 and JSON, and each body equals the booking. The three other reads are status 404, content type `text/plain`, body `Not Found`. | Yes       | [`booking-id-path.spec.ts`](../../tests/api/booking-id-path.spec.ts) `reads a suffixed booking id and rejects zero, a negative, and a word` |

## US-API-BOOK-08 Delete one booking and leave the other

As an API client,
I want deleting one booking to leave a second booking in place,
so that a delete is scoped to the id I sent.

### Acceptance criteria

1. **Given** two bookings with different guest names, **when** I search by each name, **then** each search returns only that booking's id.
2. **When** I delete the second booking, **then** the delete is status 201 and the body is `Created`. **When** I read that id, **then** the status is 404 and the body is `Not Found`. **When** I read the first id, **then** the body still equals the first booking.
3. **When** I delete the second id again, **then** the status is 405 and the body is `Method Not Allowed`. A search for the deleted guest is empty. A search for the first guest still returns the first id.

`GET` of an id that was never created is [TC-API-BOOK-008](#us-api-book-04-handle-a-missing-id-and-a-bad-create). `DELETE` of an id that was never created is [TC-API-BOOK-009](#us-api-book-04-handle-a-missing-id-and-a-bad-create). This case deletes an id that existed, then checks that the id now behaves as a missing one, and that the other booking does not.

### Test cases

| ID              | Title                                            | Type     | Priority | Preconditions                                                              | Steps                                                                                                                                                                                     | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                            |
| --------------- | ------------------------------------------------ | -------- | -------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-BOOK-014 | Deletes one of two bookings and leaves the other | Positive | High     | A demo admin token is available. Both bookings are deleted after the test. | 1. Create two bookings with different names.<br>2. Search for each name.<br>3. Delete the second booking and read both ids.<br>4. Delete the second id again.<br>5. Search for each name. | Both creates are status 200 and JSON, the ids differ, and each booking equals what was sent. Each name search returns only that id. The delete is status 201, content type `text/plain`, body `Created`. The deleted id reads 404 `Not Found`. The first id still equals the first booking. The second delete is status 405, content type `text/plain`, body `Method Not Allowed`. The deleted name searches empty. The first name still returns the first id. | Yes       | [`booking-delete-pair.spec.ts`](../../tests/api/booking-delete-pair.spec.ts) `deletes one of two bookings and leaves the other` |
