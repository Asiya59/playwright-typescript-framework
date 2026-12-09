# Test scenarios

This folder is the test catalog. It is written so a reader can see what the suite covers without opening the spec files.

The suite checks two public demo apps:

- **SauceDemo** ([saucedemo.com](https://www.saucedemo.com)) — browser tests in `tests/ui/`
- **Restful Booker** ([restful-booker.herokuapp.com](https://restful-booker.herokuapp.com)) — HTTP tests in `tests/api/`

Every `test()` in those folders has one test case here. A `test.step()` inside a test is part of that same case. The tables do not add cases the code does not run.

## How this folder is organized

Feature, then user story, then test cases.

```text
test-scenarios/
  README.md            this page: IDs, coverage, backlog
  TRACEABILITY.md      story → test case IDs → spec file
  ui/                  SauceDemo features
  api/                 Restful Booker features
```

Each feature file has the user stories for that feature. Each story has the standard form ("As a …, I want …, so that …"), acceptance criteria, and a table of the test cases that automate it.

## ID convention

| Kind       | Pattern                     | Example           |
| ---------- | --------------------------- | ----------------- |
| User story | `US-<AREA>-<FEATURE>-<nn>`  | `US-UI-LOGIN-01`  |
| Test case  | `TC-<AREA>-<FEATURE>-<nnn>` | `TC-UI-LOGIN-001` |

- `AREA` is `UI` or `API`.
- `FEATURE` is the short code for that feature: `LOGIN`, `CATALOG`, `CART`, `CHECKOUT`, `ACCOUNT`, `HEALTH`, `AUTH`, `BOOK`, `SEARCH`, `RULES`.
- Story numbers start at `01`. Test case numbers start at `001`. They run through the feature. They do not restart at 001 inside each story.
- Do not reuse a retired number. The next case in a feature takes the next free number.

## What the columns mean

| Column          | Meaning                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type            | **Positive** — the action succeeds and the result is the one the user wanted. **Negative** — the action is refused or an error is shown. **Edge** — a boundary, a quirk of the demo, or a path that is easy to get wrong. |
| Priority        | **High** — the main path, or a failure that blocks it. **Medium** — an alternate path, a boundary, or a known defect on a demo account.                                                                                   |
| Preconditions   | What is already true before the steps.                                                                                                                                                                                    |
| Steps           | What the automated test does, in order.                                                                                                                                                                                   |
| Expected result | What the test asserts. The wording matches the spec.                                                                                                                                                                      |
| Automated       | **Yes** for every case in this catalog. `@smoke` is called out when that test carries the tag. Every case is also `@regression`. UI cases are `@ui`. API cases are `@api`.                                                |
| Spec            | A relative link to the spec file, and the exact `test()` title. Search the file for that title.                                                                                                                           |

UI cases run on Chromium, Firefox, and WebKit. API cases run once, with no browser. The counts below are cases, not browser runs. A full CI run executes 36 UI cases on 3 browsers, plus 25 API cases: 133 test runs.

## Coverage summary

| Feature             | Area | Stories | Test cases | Document                                         |
| ------------------- | ---- | ------: | ---------: | ------------------------------------------------ |
| Login and session   | UI   |       4 |          6 | [ui/login.md](ui/login.md)                       |
| Product catalog     | UI   |       4 |          7 | [ui/catalog.md](ui/catalog.md)                   |
| Shopping cart       | UI   |       5 |          6 | [ui/cart.md](ui/cart.md)                         |
| Checkout            | UI   |       4 |         10 | [ui/checkout.md](ui/checkout.md)                 |
| Special accounts    | UI   |       7 |          7 | [ui/special-accounts.md](ui/special-accounts.md) |
| Health check        | API  |       1 |          1 | [api/health.md](api/health.md)                   |
| Authentication      | API  |       3 |          6 | [api/auth.md](api/auth.md)                       |
| Booking records     | API  |       4 |         10 | [api/bookings.md](api/bookings.md)               |
| Booking search      | API  |       2 |          2 | [api/search.md](api/search.md)                   |
| Booking field rules | API  |       5 |          6 | [api/field-rules.md](api/field-rules.md)         |
| **Total**           |      |  **39** |     **61** |                                                  |

UI is 24 stories and 36 test cases. API is 15 stories and 25 test cases.

## Smoke

`@smoke` is the short happy path. `npm run test:smoke` runs these five cases (the three UI cases still run on every browser project).

| ID                 | Test title                         | Feature                            |
| ------------------ | ---------------------------------- | ---------------------------------- |
| TC-UI-LOGIN-001    | logs in with the standard user     | [Login](ui/login.md)               |
| TC-UI-CART-001     | adds a backpack to the cart        | [Cart](ui/cart.md)                 |
| TC-UI-CHECKOUT-001 | completes a checkout               | [Checkout](ui/checkout.md)         |
| TC-API-AUTH-001    | returns a token for the demo admin | [Authentication](api/auth.md)      |
| TC-API-BOOK-001    | creates a booking                  | [Booking records](api/bookings.md) |

## Traceability

[TRACEABILITY.md](TRACEABILITY.md) maps each story to its test case IDs and the spec file. The second table in that file lists every spec and every `test()` title, so a new spec is easy to spot if it has no case yet.

## Not yet automated / backlog

Nothing in this list is a test case above. The suite does not run it.

From the [roadmap](../docs/ROADMAP.md). These are not started:

- An accessibility scan of the products page with axe.
- Screenshot baselines for the products page and the order confirmation.
- An OpenAPI file checked against the Zod schemas in `src/api/schemas.ts`.

Gaps next to tests that already exist:

- `performance_glitch_user` is followed through add-to-cart and a price sort. Checkout and logout are not repeated for that account.
- `problem_user` product photos are checked on the list only. The item-page photo is checked for `visual_user`, not for `problem_user`.
- HTTP Basic is checked for a partial update. A full update (`PUT`) and a delete with Basic auth are not.
- `GET /booking` with no name filter and no date filter (the full id list) is not asserted. Name search and date search are.

## Related

- Order-total pricing rules and worked examples: [US-01](../docs/user-stories/checkout-order-total.md), catalogued here as [US-UI-CHECKOUT-03](ui/checkout.md)
- Why the suite is shaped this way: [Interview notes](../docs/INTERVIEW_NOTES.md)
