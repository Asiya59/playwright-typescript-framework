# Booking field rules

[Catalog](../README.md)

These cases lock how Restful Booker actually stores a price, a pair of dates, a deposit flag, and a guest name, and which `Accept` header it will answer. A date that is not a real calendar day is normalized with JavaScript's `Date` instead of being rejected. A datetime is stored as its UTC calendar day, and a date without leading zeroes is padded. February 29 stays put in a leap year and rolls to March 1 otherwise, including in 2100. Surrounding spaces on a name are removed when the booking is created, and an unknown field is dropped. A later partial update keeps those spaces. Additional needs are not trimmed: surrounding spaces and an emoji are stored as sent, on create and on a later partial update. The JSON responses name `charset=utf-8`. Several of the results are quirks. A stricter API would reject them. The tests assert what this demo does today, so a silent change in that behavior fails the suite.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| App        | [Restful Booker](https://restful-booker.herokuapp.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Role       | API client                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Specs      | [`booking-price.spec.ts`](../../tests/api/booking-price.spec.ts), [`booking-price-format.spec.ts`](../../tests/api/booking-price-format.spec.ts), [`booking-date-order.spec.ts`](../../tests/api/booking-date-order.spec.ts), [`booking-date-patch.spec.ts`](../../tests/api/booking-date-patch.spec.ts), [`booking-date-normalize.spec.ts`](../../tests/api/booking-date-normalize.spec.ts), [`booking-deposit.spec.ts`](../../tests/api/booking-deposit.spec.ts), [`booking-accept.spec.ts`](../../tests/api/booking-accept.spec.ts), [`booking-name-trim.spec.ts`](../../tests/api/booking-name-trim.spec.ts), [`booking-leap-day.spec.ts`](../../tests/api/booking-leap-day.spec.ts), [`booking-date-clock.spec.ts`](../../tests/api/booking-date-clock.spec.ts), [`booking-needs-text.spec.ts`](../../tests/api/booking-needs-text.spec.ts) |
| Runs on    | The `api` project. No browser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Stories    | 10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Test cases | 11                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

Bookings created here are deleted afterwards. Writes that change a booking use the demo admin cookie.

`buildBooking()` normally picks a total price from 50 to 500, and a check-out that is one to five days after check-in. The cases below override those fields.

## US-API-RULES-01 Store the total price as a whole number

As an API client,
I want to know which total prices are stored, and how a fraction is cut,
so that I do not expect cents to survive.

### Acceptance criteria

1. **Given** I create a booking with total price `0`, `1`, or `999999`, **then** the create and a later read store that same whole number.
2. **Given** I send `10.9`, **then** the stored price is `10`. **Given** I send `-1.9`, **then** the stored price is `-1`. **Given** I send the string `"19.8"`, **then** the stored price is `19`.

The API keeps `totalprice` as an integer by truncating toward zero. A numeric string is coerced, then truncated the same way. Create is 200, and the body is JSON, including for a zero price.

### Test cases

| ID               | Title                                                                         | Type | Priority | Preconditions                                                      | Steps                                                                                                                                                                                                                             | Expected result                                                                                                                                                                                                                                                          | Automated | Spec                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------- | ---- | -------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-001 | Stores a total price at the lower and upper boundaries                        | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create a booking with total price `0`, then read it, then delete it.<br>2. Repeat for `1`.<br>3. Repeat for `999999`.                                                                                                          | Each create is status 200 and JSON. The created booking's total price equals the number that was sent. Each read is status 200 and JSON, and the body equals the input.                                                                                                  | Yes       | [`booking-price.spec.ts`](../../tests/api/booking-price.spec.ts) `stores a total price at the lower and upper boundaries`                                      |
| TC-API-RULES-002 | Stores a fractional or numeric-string total price as a truncated whole number | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create a booking with total price `10.9`, then read it, then delete it.<br>2. Repeat for `-1.9`.<br>3. Create a booking whose other fields are generated, but whose total price is the string `19.8`. Read it, then delete it. | `10.9` is stored as `10`. `-1.9` is stored as `-1`. `19.8` is stored as `19`. Each create is status 200 and JSON. Each read is status 200, and the body equals the input with the truncated price. The string case also checks that the created booking's price is `19`. | Yes       | [`booking-price-format.spec.ts`](../../tests/api/booking-price-format.spec.ts) `stores a fractional or numeric-string total price as a truncated whole number` |

## US-API-RULES-02 Store dates even when checkout is not later

As an API client,
I want to know that a stay is stored even when checkout is not after check-in,
so that I do not assume the API rejects a reversed stay.

### Acceptance criteria

1. **Given** check-in is `2099-11-20` and check-out is `2099-11-10`, **when** I create the booking, **then** the response and a later read store those dates unchanged.
2. **Given** check-in and check-out are both `2099-12-01`, **when** I create the booking, **then** the response and a later read store that same day for both.

The date-search test uses a stay that ends after it starts. These two do not. The API stores the strings and does not check the order.

### Test cases

| ID               | Title                                            | Type | Priority | Preconditions                                                      | Steps                                                                                                                                                                   | Expected result                                                                                                                                                        | Automated | Spec                                                                                                                          |
| ---------------- | ------------------------------------------------ | ---- | -------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-003 | Stores a stay when checkout is not after checkin | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create a booking with check-in `2099-11-20` and check-out `2099-11-10`. Read it. Delete it.<br>2. Create a booking with both dates `2099-12-01`. Read it. Delete it. | Each create is status 200 and JSON, and the created dates equal what was sent. Each read is status 200 and JSON, and the body equals the input, including those dates. | Yes       | [`booking-date-order.spec.ts`](../../tests/api/booking-date-order.spec.ts) `stores a stay when checkout is not after checkin` |

## US-API-RULES-03 Change the stay dates on an existing booking

As an API client,
I want a partial update to replace the stay dates without changing the guest,
so that a date change does not rewrite the rest of the booking.

### Acceptance criteria

1. **Given** a booking whose stay is `2095-03-01` to `2095-03-04`, **when** I `PATCH` both dates to `2095-04-10` and `2095-04-12`, **then** the dates change and the guest, the price, and the other fields stay as they were.
2. **Given** that booking, **when** I `PATCH` a date object that has check-in `2095-05-20` and no check-out, **then** the call is not rejected. The stored check-out is `0NaN-aN-aN`.

A stay that omits checkout is not a 400. The server formats a missing day, and that broken value is what gets stored. The first-name patch and the additional-needs patch leave the dates alone. This case is the one that changes them.

### Test cases

| ID               | Title                                                                         | Type | Priority | Preconditions                    | Steps                                                                                                                                                                                                                                                                                                | Expected result                                                                                                                                                                                                                                                                                                                           | Automated | Spec                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------- | ---- | -------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-004 | Replaces the stay dates and stores a broken checkout when one date is missing | Edge | Medium   | A demo admin token is available. | 1. Create a booking with check-in `2095-03-01` and check-out `2095-03-04`.<br>2. `PATCH` `bookingdates` to check-in `2095-04-10` and check-out `2095-04-12`.<br>3. Read the booking.<br>4. `PATCH` `bookingdates` with only check-in `2095-05-20`.<br>5. Read the booking.<br>6. Delete the booking. | Create is status 200 and JSON. The first patch is status 200 and JSON. The patched body and the first read equal the original booking with the April dates. The second patch is status 200 and JSON. That body and the second read equal the original booking with check-in `2095-05-20` and check-out `0NaN-aN-aN`. Both reads are JSON. | Yes       | [`booking-date-patch.spec.ts`](../../tests/api/booking-date-patch.spec.ts) `replaces the stay dates and stores a broken checkout when one date is missing` |

## US-API-RULES-04 Store the deposit flag by truthiness

As an API client,
I want to know which values become `depositpaid: true`,
so that the string `"false"` is not mistaken for a false flag.

### Acceptance criteria

1. **Given** I send the values below as `depositpaid`, **then** the created booking and a later read store the boolean in the stored column.

| Sent      | Stored  |
| --------- | ------- |
| `false`   | `false` |
| `"false"` | `true`  |
| `""`      | `false` |
| `0`       | `false` |
| `1`       | `true`  |

The price-format test truncates `totalprice`. `depositpaid` is a different rule: the server keeps JavaScript truthiness, so the string `"false"` is stored as `true`.

### Test cases

| ID               | Title                                                      | Type | Priority | Preconditions                                                      | Steps                                                                                                        | Expected result                                                                                                                                                                   | Automated | Spec                                                                                                                              |
| ---------------- | ---------------------------------------------------------- | ---- | -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-005 | Stores depositpaid by truthiness, not by parsing a boolean | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. For each sent value in the table above, create a booking with that `depositpaid`, read it, and delete it. | Each create is status 200 and JSON. The created `depositpaid` equals the stored column. Each read is status 200 and JSON, and the body equals the input with that stored boolean. | Yes       | [`booking-deposit.spec.ts`](../../tests/api/booking-deposit.spec.ts) `stores depositpaid by truthiness, not by parsing a boolean` |

## US-API-RULES-05 Choose JSON or XML, and be refused for text/xml

As an API client,
I want the booking as JSON or as XML when I ask for those types,
so that I know which `Accept` header this API will honor.

### Acceptance criteria

1. **Given** a booking exists, **when** I `GET` it with `Accept: application/json`, **then** the status is 200, the content type is JSON, and the body equals the booking.
2. **When** I `GET` it with `Accept: application/xml`, **then** the status is 200, the content type contains `text/html`, and the body is XML with the same fields.
3. **When** I `GET` it with `Accept: text/xml`, **then** the status is 418, the content type is `text/plain`, and the body is `I'm a Teapot`.

The XML body is XML. This API labels that response as `text/html`. Asking for `text/xml` is not a 406. The body is the signal.

The booking in this test uses plain letters so the XML step can match the text without escapes: first name `XmlGuest`, last name `HeaderCheck`, additional needs `Breakfast`, deposit paid `true`. The price and the dates are whatever the builder generated, and the XML must contain those same values.

### Test cases

| ID               | Title                                                    | Type | Priority | Preconditions                                                     | Steps                                                                                                                                                                                                                                                                    | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                          |
| ---------------- | -------------------------------------------------------- | ---- | -------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-006 | Returns the booking as JSON or XML, and rejects text/xml | Edge | Medium   | A demo admin token is available, used only to delete the booking. | 1. Create a booking named `XmlGuest` `HeaderCheck`, with additional needs `Breakfast` and deposit paid.<br>2. `GET` it with `Accept: application/json`.<br>3. `GET` it with `Accept: application/xml`.<br>4. `GET` it with `Accept: text/xml`.<br>5. Delete the booking. | Create is status 200. The JSON read is status 200, content type `application/json`, and the body equals the booking. The XML read is status 200, content type `text/html`, and the text contains an XML declaration plus `firstname`, `lastname`, `totalprice`, `depositpaid`, `checkin`, `checkout`, and `additionalneeds` elements for the stored values. The `text/xml` read is status 418, content type `text/plain`, body `I'm a Teapot`. | Yes       | [`booking-accept.spec.ts`](../../tests/api/booking-accept.spec.ts) `returns the booking as JSON or XML, and rejects text/xml` |

## US-API-RULES-06 Normalize a stay date that is not on the calendar

As an API client,
I want an impossible stay date to be stored as the value JavaScript's `Date` produces,
so that a rolled-over day and an unparseable date are not mistaken for the text that was sent.

### Acceptance criteria

1. **Given** check-in `2091-04-31` and check-out `2091-06-31`, **when** I create the booking and read it back, **then** the stored dates are `2091-05-01` and `2091-07-01`. April and June have 30 days, so each 31st is the first of the next month.
2. **Given** check-in `not-a-date` and check-out `2091-13-40`, **when** I create the booking and read it back, **then** both stored dates are `0NaN-aN-aN`.

The service formats `Date` with the UTC year, month, and day. A value `Date` cannot parse becomes `NaN`. Padding that with `("0" + NaN).slice(-4)` and `slice(-2)` produces `0NaN-aN-aN`. The shared booking schema only allows `yyyy-mm-dd`, so this case parses the body with a wider date string and then checks the exact text. Every other field is the value that was sent. Create and the read are status 200 and JSON.

### Test cases

| ID               | Title                                                                        | Type | Priority | Preconditions                                                      | Steps                                                                                                                                                                                                    | Expected result                                                                                                                                                                                | Automated | Spec                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------- | ---- | -------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-007 | Rolls an impossible day forward and stores an unparseable date as 0NaN-aN-aN | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create a booking with check-in `2091-04-31` and check-out `2091-06-31`, read it, and delete it.<br>2. Create a booking with check-in `not-a-date` and check-out `2091-13-40`, read it, and delete it. | Both creates and both reads are status 200 and JSON. Step 1 stores `2091-05-01` and `2091-07-01`. Step 2 stores `0NaN-aN-aN` for both dates. Every other field equals the value that was sent. | Yes       | [`booking-date-normalize.spec.ts`](../../tests/api/booking-date-normalize.spec.ts) `rolls an impossible day forward and stores an unparseable date as 0NaN-aN-aN` |

## US-API-RULES-07 Trim a guest name on create and keep spaces on patch

As an API client,
I want to know that surrounding spaces are removed when a booking is created, and kept when a name is patched,
so that I do not search for the text I sent on create.

### Acceptance criteria

1. **Given** a first name with spaces around it, a last name with a double space in the middle, and an extra `nickname` field, **when** I create the booking, **then** the stored first name has no surrounding spaces, the double space in the last name remains, and `nickname` is not stored.
2. **When** I search by the trimmed first name and that last name, **then** the list is that booking id. **When** I search by the padded first name, **then** the list is empty.
3. **When** I `PATCH` the first name back to the padded text, **then** the spaces are stored. The padded search returns the id, and the trimmed search returns an empty list.

Create trims the ends of the name. It does not collapse a space in the middle. `PATCH` does not trim. The name search matches the stored text, not the text from the original create. The names look like `  Ada <10 letters or digits>  ` and `Lo  <the same suffix>`, so this test does not collide with other bookings on the public API.

The shared booking schema only describes fields the API documents. `nickname` is checked on the raw JSON, before that schema is applied, because a schema that drops unknown keys would hide the field if the API had kept it.

### Test cases

| ID               | Title                                                  | Type | Priority | Preconditions                                                     | Steps                                                                                                                                                                                                                                                                                                                                                                                                                   | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                              |
| ---------------- | ------------------------------------------------------ | ---- | -------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-008 | Trims a guest name on create and keeps spaces on patch | Edge | Medium   | A demo admin token is available, used only to delete the booking. | 1. Create a booking whose first name has surrounding spaces, whose last name has an internal double space, and which includes `nickname`.<br>2. Read the booking.<br>3. Search by the trimmed first name, then by the padded first name.<br>4. `PATCH` the first name back to the padded text.<br>5. Read the booking.<br>6. Search by the padded first name, then by the trimmed first name.<br>7. Delete the booking. | Create is status 200 and JSON. The created booking and the first read equal the sent booking with the first name trimmed, the double space kept, and no `nickname`. The trimmed search is status 200 and JSON, and the id list is that one booking. The padded search is status 200 and the id list is empty. The patch and the second read are status 200 and JSON, and the first name is the padded text. After the patch, the padded search returns the id and the trimmed search is empty. | Yes       | [`booking-name-trim.spec.ts`](../../tests/api/booking-name-trim.spec.ts) `trims a guest name on create and keeps spaces on patch` |

## US-API-RULES-08 Keep February 29 only in a leap year

As an API client,
I want a real leap day to be stored, and a February 29 that is not a leap day to move forward,
so that I know the service is using a calendar and not rejecting the date.

### Acceptance criteria

1. **Given** check-in `2096-02-29` and check-out `2096-03-01`, **when** I create the booking and read it, **then** both dates are unchanged. 2096 is a leap year.
2. **Given** check-in `2023-02-29` and check-out `2023-03-02`, **when** I create the booking and read it, **then** the check-in is `2023-03-01` and the check-out stays `2023-03-02`. 2023 is not a leap year.
3. **Given** check-in `2100-02-29` and check-out `2100-03-02`, **when** I create the booking and read it, **then** the check-in is `2100-03-01` and the check-out stays `2100-03-02`. 2100 is divisible by 100 and not by 400, so it is not a leap year either.

The service runs each date through JavaScript's `Date` and stores the UTC year, month, and day. April 31 rolls forward every year. That case is [TC-API-RULES-007](#us-api-rules-06-normalize-a-stay-date-that-is-not-on-the-calendar). February 29 depends on the year. Every other field is stored as sent. Each booking is deleted afterwards.

### Test cases

| ID               | Title                                                           | Type | Priority | Preconditions                                                      | Steps                                                                                                                                                                                                                                                             | Expected result                                                                                                                                                                                                                                                         | Automated | Spec                                                                                                                                     |
| ---------------- | --------------------------------------------------------------- | ---- | -------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-009 | Keeps February 29 in a leap year and rolls it forward otherwise | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create check-in `2096-02-29` and check-out `2096-03-01`, read it, and delete it.<br>2. Create check-in `2023-02-29` and check-out `2023-03-02`, read it, and delete it.<br>3. Create check-in `2100-02-29` and check-out `2100-03-02`, read it, and delete it. | Each create and each read is status 200 and JSON. Step 1 stores both dates unchanged. Step 2 stores check-in `2023-03-01` and check-out `2023-03-02`. Step 3 stores check-in `2100-03-01` and check-out `2100-03-02`. Every other field equals the value that was sent. | Yes       | [`booking-leap-day.spec.ts`](../../tests/api/booking-leap-day.spec.ts) `keeps February 29 in a leap year and rolls it forward otherwise` |

## US-API-RULES-09 Store a datetime as its UTC day

As an API client,
I want a check-in time to be stored as the UTC calendar day,
so that a zone offset or a missing zero does not surprise me later.

### Acceptance criteria

1. **Given** check-in `2031-06-01T23:30:00.000Z` and check-out `2031-06-08T00:30:00.000Z`, **when** I create the booking and read it, **then** the dates are `2031-06-01` and `2031-06-08`.
2. **Given** check-in `2031-01-05T00:00:00+02:00` and check-out `2031-01-05T00:00:00-02:00`, **when** I create the booking and read it, **then** the check-in is `2031-01-04` and the check-out is `2031-01-05`. Midnight in a positive offset is the previous UTC day.
3. **Given** check-in `2031-1-5` and check-out `2031-1-9`, **when** I create the booking and read it, **then** the dates are `2031-01-05` and `2031-01-09`.

The service does not keep the time. It formats the UTC year, month, and day, with leading zeroes. An impossible day such as April 31 is [TC-API-RULES-007](#us-api-rules-06-normalize-a-stay-date-that-is-not-on-the-calendar). February 29 is [TC-API-RULES-009](#us-api-rules-08-keep-february-29-only-in-a-leap-year). Every other field is stored as sent. Each booking is deleted afterwards.

### Test cases

| ID               | Title                                                  | Type | Priority | Preconditions                                                      | Steps                                                                                                                                                                                                                         | Expected result                                                                                                                                                                                                                            | Automated | Spec                                                                                                                                |
| ---------------- | ------------------------------------------------------ | ---- | -------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-010 | Stores a datetime as its UTC day and pads a short date | Edge | Medium   | A demo admin token is available, used only to delete each booking. | 1. Create the UTC times, read the booking, and delete it.<br>2. Create the two offsets of midnight on `2031-01-05`, read the booking, and delete it.<br>3. Create `2031-1-5` and `2031-1-9`, read the booking, and delete it. | Each create and each read is status 200 and JSON. Step 1 stores `2031-06-01` and `2031-06-08`. Step 2 stores `2031-01-04` and `2031-01-05`. Step 3 stores `2031-01-05` and `2031-01-09`. Every other field equals the value that was sent. | Yes       | [`booking-date-clock.spec.ts`](../../tests/api/booking-date-clock.spec.ts) `stores a datetime as its UTC day and pads a short date` |

## US-API-RULES-10 Keep spaces and an emoji in additional needs

As an API client,
I want additional needs to keep the spaces and symbols I sent,
so that a note is not rewritten the way a guest name is.

### Acceptance criteria

1. **Given** `additionalneeds` is `  Late checkout <suffix> 🍵  `, **when** I create the booking, **then** the status is 200, the content type is `application/json; charset=utf-8`, and `additionalneeds` equals that string. The other fields equal what was sent.
2. **When** I read the booking, **then** the status is 200, the content type names `charset=utf-8`, and the body equals the created booking.
3. **When** I `PATCH` `additionalneeds` to `  Extra pillow <suffix> 🍵  `, **then** the response and a later read both keep that new string, including the spaces and the emoji, and the other fields stay as they were.

A guest name is trimmed on create. That rule is [TC-API-RULES-008](#us-api-rules-07-trim-a-guest-name-on-create-and-keep-spaces-on-patch). An empty additional-needs string is [TC-API-BOOK-011](bookings.md#us-api-book-05-store-an-empty-additional-needs-string). This case is the text that is not empty and is not trimmed.

### Test cases

| ID               | Title                                                        | Type | Priority | Preconditions                                                     | Steps                                                                                                                                                                                                                                | Expected result                                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                                      |
| ---------------- | ------------------------------------------------------------ | ---- | -------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| TC-API-RULES-011 | Stores additional needs with surrounding spaces and an emoji | Edge | Medium   | A demo admin token is available, used only to delete the booking. | 1. `POST /booking` with additional needs that have surrounding spaces and a teacup emoji.<br>2. `GET /booking/:id`.<br>3. `PATCH` additional needs to a different spaced string with the same emoji.<br>4. `GET /booking/:id` again. | The create, the patch, and both reads are status 200 and `application/json; charset=utf-8`. The create and the first read equal the body that was sent, including the spaces and the emoji. The patch and the second read keep the new additional needs and leave every other field unchanged. | Yes       | [`booking-needs-text.spec.ts`](../../tests/api/booking-needs-text.spec.ts) `stores additional needs with surrounding spaces and an emoji` |
