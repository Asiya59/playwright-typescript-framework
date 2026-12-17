# Authentication

[Catalog](../README.md)

A caller gets a token for the Restful Booker demo admin, and is refused when the credentials are not that admin. Writes to a booking are refused unless the call uses a credential this API accepts.

The demo admin username and password are the public values `admin` and `password123`. They come from the environment (`BOOKER_USERNAME`, `BOOKER_PASSWORD`) and fall back to those defaults.

The token from `POST /auth` is sent back as a cookie, `Cookie: token=<value>`. It is not a Bearer header. The cookie name is case-sensitive. Quotes around the value are accepted, and another cookie may sit in front of it. A partial update, a full update, and a delete also accept HTTP Basic for the same admin.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [Restful Booker](https://restful-booker.herokuapp.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Role       | API client                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Specs      | [`auth.spec.ts`](../../tests/api/auth.spec.ts), [`auth-credentials.spec.ts`](../../tests/api/auth-credentials.spec.ts), [`auth-token.spec.ts`](../../tests/api/auth-token.spec.ts), [`bookings.spec.ts`](../../tests/api/bookings.spec.ts), [`booking-auth.spec.ts`](../../tests/api/booking-auth.spec.ts), [`booking-basic-auth.spec.ts`](../../tests/api/booking-basic-auth.spec.ts), [`booking-basic-put.spec.ts`](../../tests/api/booking-basic-put.spec.ts), [`booking-basic-delete.spec.ts`](../../tests/api/booking-basic-delete.spec.ts), [`booking-cookie.spec.ts`](../../tests/api/booking-cookie.spec.ts) |
| Runs on    | The `api` project. No browser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Stories    | 7                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Test cases | 10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

`POST /auth` answers 200 even when the credentials are wrong. The body is the signal: `{ "reason": "Bad credentials" }`, and no token. A test that only checks the status would pass for the wrong reason.

The bad-token case lives in `bookings.spec.ts` because it updates a booking. It is catalogued here because the check is authorization.

## US-API-AUTH-01 Get a token for the demo admin

As an API client,
I want a token when I send the demo admin username and password,
so that I can change a booking.

### Acceptance criteria

1. **Given** I send the demo admin username and password to `POST /auth`, **then** the status is 200 and the body has a non-empty `token` string.

### Test cases

| ID              | Title                              | Type     | Priority | Preconditions                             | Steps                                                      | Expected result                                                                                           | Automated      | Spec                                                                                |
| --------------- | ---------------------------------- | -------- | -------- | ----------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------- |
| TC-API-AUTH-001 | Returns a token for the demo admin | Positive | High     | The demo admin credentials are available. | 1. `POST /auth` with the demo admin username and password. | Status 200. The body matches the auth-token schema: `token` is a string and its length is greater than 0. | Yes (`@smoke`) | [`auth.spec.ts`](../../tests/api/auth.spec.ts) `returns a token for the demo admin` |

## US-API-AUTH-02 Refuse credentials that are not the demo admin

As an API client,
I want no token when the username or password is not exactly the demo admin,
so that a near miss is not treated as a login.

### Acceptance criteria

1. **Given** I send the real username and the password `not-the-password`, **then** the status is 200 and the body is `{ "reason": "Bad credentials" }`.
2. **Given** I send any of the other rejected bodies below, **then** the status is 200, the content type is JSON, and the body is the same reason. None of them include a token.

The rejected bodies in TC-API-AUTH-003, each as its own step:

1. Username `nobody` and the real password.
2. The real username and an empty password.
3. An empty username and an empty password.
4. A username that differs only by the case of the first letter, with the real password.
5. The real username and a password that differs only by the case of the first letter.
6. The real password plus a trailing space.
7. A leading space plus the real username.
8. A JSON body with no fields.
9. The real username and no password field.
10. The real password and no username field.

### Test cases

| ID              | Title                                                               | Type     | Priority | Preconditions                                   | Steps                                                                         | Expected result                                                                                                                        | Automated | Spec                                                                                                                                         |
| --------------- | ------------------------------------------------------------------- | -------- | -------- | ----------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-002 | Does not return a token for a bad password                          | Negative | High     | The demo admin username is known.               | 1. `POST /auth` with the demo admin username and password `not-the-password`. | Status 200. The body is exactly `{ "reason": "Bad credentials" }`.                                                                     | Yes       | [`auth.spec.ts`](../../tests/api/auth.spec.ts) `does not return a token for a bad password`                                                  |
| TC-API-AUTH-003 | Does not return a token when the credentials are not the demo admin | Negative | High     | The demo admin username and password are known. | 1. `POST /auth` once for each rejected body in the list above.                | Every response is status 200, the content type contains `application/json`, and the body is exactly `{ "reason": "Bad credentials" }`. | Yes       | [`auth-credentials.spec.ts`](../../tests/api/auth-credentials.spec.ts) `does not return a token when the credentials are not the demo admin` |

## US-API-AUTH-03 Allow a booking change only with an accepted credential

As an API client,
I want a booking change to be refused when I send no cookie, a wrong token, or a Bearer token,
so that only an accepted credential can change the booking.

### Acceptance criteria

1. **Given** a booking exists, **when** I `PUT` a new booking with cookie `token=not-a-real-token`, **then** the status is 403, the body is `Forbidden`, and a later read still returns the original booking.
2. **Given** a booking exists, **when** I `PATCH` or `DELETE` with no cookie at all, **then** each call is 403 `text/plain` `Forbidden`, and the booking is unchanged after both.
3. **Given** a booking exists, **when** I `PATCH` with `Authorization: Bearer <real token>`, **then** the call is 403 and the booking is unchanged. The same token works as a cookie. The scheme is what fails.
4. **When** I `PATCH` with HTTP Basic and a wrong password, **then** the call is 403 and the booking is unchanged.
5. **When** I `PATCH` with HTTP Basic for the demo admin and a new first name, **then** the status is 200 and only the first name changes.

### Test cases

| ID              | Title                                                              | Type     | Priority | Preconditions                                                                                | Steps                                                                                                                                                                                                                                                                                                                                                    | Expected result                                                                                                                                                                                                                                                                                                       | Automated | Spec                                                                                                                                            |
| --------------- | ------------------------------------------------------------------ | -------- | -------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-004 | Rejects an update when the token is wrong                          | Negative | High     | A booking exists. It is deleted after the test.                                              | 1. `PUT /booking/:id` with a full new booking and cookie `token=not-a-real-token`.<br>2. `GET /booking/:id`.                                                                                                                                                                                                                                             | The update is status 403 and the body is `Forbidden`. The read is status 200 and the body still equals the original booking.                                                                                                                                                                                          | Yes       | [`bookings.spec.ts`](../../tests/api/bookings.spec.ts) `rejects an update when the token is wrong`                                              |
| TC-API-AUTH-005 | Rejects a partial update and a delete when no token is sent        | Negative | High     | A booking exists. It is deleted after the test. No cookie is sent on the writes.             | 1. `PATCH /booking/:id` with `{ "firstname": "ShouldNotStick" }`.<br>2. Read the booking.<br>3. `DELETE /booking/:id`.<br>4. Read the booking again.                                                                                                                                                                                                     | Both writes are status 403, content type `text/plain`, body `Forbidden`. Both reads are status 200 and the body still equals the original booking.                                                                                                                                                                    | Yes       | [`booking-auth.spec.ts`](../../tests/api/booking-auth.spec.ts) `rejects a partial update and a delete when no token is sent`                    |
| TC-API-AUTH-006 | Accepts HTTP Basic for a partial update and rejects a Bearer token | Edge     | High     | A booking exists. A real admin token has been issued. The booking is deleted after the test. | 1. `PATCH` with `Authorization: Bearer <token>` and first name `BearerGuest`.<br>2. Read the booking.<br>3. `PATCH` with HTTP Basic, username of the demo admin, password `not-the-password`, and first name `WrongBasic`.<br>4. Read the booking.<br>5. `PATCH` with HTTP Basic for the demo admin and first name `BasicGuest`.<br>6. Read the booking. | Steps 1 and 3 are status 403, content type `text/plain`, body `Forbidden`. The reads after them still equal the original booking, and the read after the Bearer call is JSON. Step 5 is status 200 and JSON. The body equals the original booking with first name `BasicGuest`. The last read matches that same body. | Yes       | [`booking-basic-auth.spec.ts`](../../tests/api/booking-basic-auth.spec.ts) `accepts HTTP Basic for a partial update and rejects a Bearer token` |

## US-API-AUTH-04 Replace a booking with HTTP Basic

As an API client,
I want a full update to accept the demo admin as HTTP Basic, and to refuse a wrong password,
so that `PUT` is held to the same credential rule as a partial update.

### Acceptance criteria

1. **Given** a booking exists, **when** I `PUT` a full booking with HTTP Basic and password `not-the-password`, **then** the status is 403, the body is `Forbidden`, and a later read still returns the original booking.
2. **When** I `PUT` a different full booking with HTTP Basic for the demo admin, **then** the status is 200 and a later read returns that replacement, not a merge with the old fields.

`PUT` replaces every field. A wrong password must not change any of them. The replacement guest is `Replaced ByBasic`, the total price is 333, the deposit is unpaid, the stay is `2099-03-01` to `2099-03-04`, and the needs are `Late checkout`.

### Test cases

| ID              | Title                                                             | Type | Priority | Preconditions                                                                                | Steps                                                                                                                                                                                                                                                                                          | Expected result                                                                                                                                                                                                                                                 | Automated | Spec                                                                                                                                         |
| --------------- | ----------------------------------------------------------------- | ---- | -------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-007 | Accepts HTTP Basic for a full update and rejects a wrong password | Edge | High     | A booking exists. A real admin token has been issued. The booking is deleted after the test. | 1. `PUT /booking/:id` with HTTP Basic, the demo admin username, password `not-the-password`, and a full booking whose first name is `ShouldNotStick`.<br>2. Read the booking.<br>3. `PUT /booking/:id` with HTTP Basic for the demo admin and the replacement booking.<br>4. Read the booking. | Step 1 is status 403, content type `text/plain`, body `Forbidden`. The read after it is JSON and still equals the original booking. Step 3 is status 200 and JSON, and the body equals the replacement. The last read is JSON and equals that same replacement. | Yes       | [`booking-basic-put.spec.ts`](../../tests/api/booking-basic-put.spec.ts) `accepts HTTP Basic for a full update and rejects a wrong password` |

## US-API-AUTH-05 Delete a booking with HTTP Basic

As an API client,
I want a delete to accept the demo admin as HTTP Basic, and to refuse a wrong password,
so that removing a booking is held to the same credential rule as an update.

### Acceptance criteria

1. **Given** a booking exists, **when** I `DELETE` it with HTTP Basic and password `not-the-password`, **then** the status is 403, the body is `Forbidden`, and a later read still returns the original booking.
2. **When** I `DELETE` it with HTTP Basic for the demo admin, **then** the status is 201, the body is `Created`, and a later read is 404 `Not Found`.

A wrong password must not remove the booking. The successful delete uses the same 201 and plain-text body as a delete that sends the token cookie.

### Test cases

| ID              | Title                                                        | Type | Priority | Preconditions                                                                                | Steps                                                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                                          |
| --------------- | ------------------------------------------------------------ | ---- | -------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-008 | Accepts HTTP Basic for a delete and rejects a wrong password | Edge | High     | A booking exists. A real admin token has been issued. The booking is deleted after the test. | 1. `DELETE /booking/:id` with HTTP Basic, the demo admin username, and password `not-the-password`.<br>2. Read the booking.<br>3. `DELETE /booking/:id` with HTTP Basic for the demo admin.<br>4. Read the booking. | Step 1 is status 403, content type `text/plain`, body `Forbidden`. The read after it is JSON and still equals the original booking. Step 3 is status 201, content type `text/plain`, body `Created`. The last read is status 404, content type `text/plain`, body `Not Found`. | Yes       | [`booking-basic-delete.spec.ts`](../../tests/api/booking-basic-delete.spec.ts) `accepts HTTP Basic for a delete and rejects a wrong password` |

## US-API-AUTH-06 Receive a token of a fixed shape, and not a cookie

As an API client,
I want the demo admin token to have a stable shape, and a wrong content type to be refused,
so that I do not treat every 200 from `POST /auth` as a session.

### Acceptance criteria

1. **Given** I `POST /auth` twice with the demo admin as JSON, **then** each status is 200, each body is JSON with only a `token`, each token is 15 lowercase hex characters, the two tokens differ, and neither response sets a cookie.
2. **Given** I send that username and password plus an extra `role` field, **then** the response has the same shape and still sets no cookie.
3. **Given** I send that same JSON as `Content-Type: text/plain`, **then** the status is 200, the body is `{ "reason": "Bad credentials" }`, and there is no token.

[TC-API-AUTH-001](#us-api-auth-01-get-a-token-for-the-demo-admin) checks that a token exists. This case locks the shape and the headers. The API does not set a cookie. The client sends `Cookie: token=<value>` itself. An unknown field on a JSON body does not block the token. A body that is not sent as JSON does, even when the password inside it is the right one.

### Test cases

| ID              | Title                                                  | Type     | Priority | Preconditions                                       | Steps                                                                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                                                                       | Automated | Spec                                                                                                                |
| --------------- | ------------------------------------------------------ | -------- | -------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-009 | Returns a 15-character token and does not set a cookie | Positive | High     | The demo admin username and password are available. | 1. `POST /auth` twice as JSON with the demo admin.<br>2. `POST /auth` as JSON with those credentials and an extra `role` field.<br>3. `POST /auth` with `Content-Type: text/plain` and the same username and password as JSON text. | Each JSON login is status 200, content type `application/json`, and has no `set-cookie` header. Each body is only `{ "token": "<15 lowercase hex characters>" }`. The first two tokens differ. The `text/plain` call is status 200, content type `application/json`, and the body is `{ "reason": "Bad credentials" }` with no token. | Yes       | [`auth-token.spec.ts`](../../tests/api/auth-token.spec.ts) `returns a 15-character token and does not set a cookie` |

## US-API-AUTH-07 Send the token as a cookie the service can read

As an API client,
I want a booking change to accept the token only when the cookie is written the way this API reads it,
so that a near miss in the header is not treated as a login.

### Acceptance criteria

1. **Given** a booking exists, **when** I `PATCH` it with `Cookie: theme=dark; token=<token>`, **then** the status is 200, the content type is JSON, and the new additional needs are stored.
2. **When** I `PATCH` with `Cookie: token="<token>"`, **then** the status is 200 and the new first name is stored. Quotes around the value are removed before the token is checked.
3. **When** I `PATCH` with `Cookie: Token=<token>`, **then** the status is 403, the content type is `text/plain`, and the body is `Forbidden`. The cookie name is case-sensitive.
4. **When** I `PATCH` with `Cookie: token=`, **then** the status is 403 and the body is `Forbidden`.
5. **When** I `PATCH` with `Cookie: token=Bearer <token>`, **then** the status is 403 and the body is `Forbidden`. A later read still has the first name and the additional needs from the two accepted calls, and every other field is unchanged.

A wrong token value is [TC-API-AUTH-004](#us-api-auth-03-allow-a-booking-change-only-with-an-accepted-credential). A missing cookie is [TC-API-AUTH-005](#us-api-auth-03-allow-a-booking-change-only-with-an-accepted-credential). `Authorization: Bearer` is [TC-API-AUTH-006](#us-api-auth-03-allow-a-booking-change-only-with-an-accepted-credential). This case sends the real token and varies the cookie text.

### Test cases

| ID              | Title                                                                     | Type | Priority | Preconditions                                      | Steps                                                                                                                                                                                                                                                                                                                                             | Expected result                                                                                                                                                                                                                                                                                                                            | Automated | Spec                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------- | ---- | -------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-AUTH-010 | Accepts a quoted token and an extra cookie, and refuses a mistyped cookie | Edge | High     | A booking exists. A demo admin token is available. | 1. `PATCH` with `theme=dark; token=<token>` and a new additional needs value.<br>2. `PATCH` with `token="<token>"` and a new first name.<br>3. `PATCH` with `Token=<token>` and a new last name.<br>4. `PATCH` with `token=` and a new total price.<br>5. `PATCH` with `token=Bearer <token>` and a flipped deposit flag.<br>6. Read the booking. | Steps 1 and 2 are status 200 and JSON, and they store the new additional needs and the new first name. Steps 3, 4, and 5 are status 403, content type `text/plain`, and the body is `Forbidden`. The read is status 200 and JSON. It matches the booking after step 2. The last name, the total price, and the deposit flag are unchanged. | Yes       | [`booking-cookie.spec.ts`](../../tests/api/booking-cookie.spec.ts) `accepts a quoted token and an extra cookie, and refuses a mistyped cookie` |
