# Health check

[Catalog](../README.md)

A caller asks Restful Booker whether it is up. The ping does not send an auth cookie.

|            |                                                                          |
| ---------- | ------------------------------------------------------------------------ |
| App        | [Restful Booker](https://restful-booker.herokuapp.com)                   |
| Role       | API client                                                               |
| Spec       | [`tests/api/booking-ping.spec.ts`](../../tests/api/booking-ping.spec.ts) |
| Runs on    | The `api` project. No browser.                                           |
| Stories    | 1                                                                        |
| Test cases | 1                                                                        |

## US-API-HEALTH-01 Know the service is up

As an API client,
I want a health check I can trust,
so that I do not call a live service down because the status is not 200.

### Acceptance criteria

1. **Given** the service is up, **when** I `GET /ping`, **then** the status is 201, the content type is `text/plain`, and the body is `Created`.

Delete also returns 201. Ping does too. A check that only allows 200 would call a healthy service down.

### Test cases

| ID                | Title                                     | Type     | Priority | Preconditions         | Steps           | Expected result                                                            | Automated | Spec                                                                                                       |
| ----------------- | ----------------------------------------- | -------- | -------- | --------------------- | --------------- | -------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| TC-API-HEALTH-001 | Answers the health check with 201 Created | Positive | High     | No token is required. | 1. `GET /ping`. | Status 201. The content type contains `text/plain`. The body is `Created`. | Yes       | [`booking-ping.spec.ts`](../../tests/api/booking-ping.spec.ts) `answers the health check with 201 Created` |
