# Playwright TypeScript Framework

[![CI](https://github.com/Asiya59/playwright-typescript-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/Asiya59/playwright-typescript-framework/actions/workflows/ci.yml)

Portfolio project by **Amy Asiya**, QA Automation Engineer.

UI and API checks in one TypeScript repo, using Playwright only. The shop tests run against [SauceDemo](https://www.saucedemo.com). The API tests run against [Restful Booker](https://restful-booker.herokuapp.com). Both are public demo apps, so there are no secrets to set up.

Latest HTML report (after GitHub Pages is switched on): [asiya59.github.io/playwright-typescript-framework](https://asiya59.github.io/playwright-typescript-framework/)

## What the suite covers

28 test cases. The 19 UI cases run on Chromium, Firefox, and WebKit. The 9 API cases run once, with no browser.

| Area        | Cases                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| Login       | valid user, locked-out user, bad password, empty fields, logout                                        |
| Catalog     | sort by name (A–Z and Z–A) and by price (low–high and high–low)                                        |
| Cart        | add an item, remove it                                                                                 |
| Checkout    | full purchase, and the three required-field errors                                                     |
| Order total | one item, two items, tax, remove an item, blocked overview, both cancel paths                          |
| API         | auth token, bad password, create, get, full update, partial update, delete, bad token, missing booking |

The order-total row is [US-01](docs/user-stories/checkout-order-total.md): the shopper reviews item total, 8% tax, and the amount due before paying. Each acceptance criterion maps to a test title in `tests/ui/order-total.spec.ts`.

API responses are checked with [Zod](https://zod.dev) schemas, not only status codes.

## Tech stack

- [TypeScript](https://www.typescriptlang.org/)
- [Playwright Test](https://playwright.dev/) (`@playwright/test`)
- [Zod](https://zod.dev) for response schemas
- [@faker-js/faker](https://fakerjs.dev/) for customer and booking data
- [dotenv](https://github.com/motdotla/dotenv) for optional local overrides
- ESLint and Prettier

No Java. No RestAssured. No second test runner.

## Architecture

```mermaid
flowchart LR
  subgraph suite [Playwright]
    uiTests[UI specs]
    apiTests[API specs]
    fixtures[Fixtures]
  end

  subgraph ui [Browser projects]
    pages[Page objects]
    sauce[SauceDemo]
  end

  subgraph api [API project]
    client[BookingClient]
    booker[Restful Booker]
  end

  fixtures --> uiTests
  fixtures --> apiTests
  uiTests --> pages --> sauce
  apiTests --> client --> booker
```

The config starts four projects. Chromium, Firefox, and WebKit each open SauceDemo. The `api` project sends HTTP requests and does not launch a browser. UI and API use different base URLs, both coming from environment variables.

## Project structure

```text
playwright.config.ts       projects, retries, traces, base URLs
src/config/env.ts          defaults and .env loading
src/pages/                 page objects for login, inventory, cart, checkout
src/api/BookingClient.ts   typed HTTP calls for Restful Booker
src/api/schemas.ts         Zod schemas and the types inferred from them
src/fixtures/test.ts       logged-in page, API client, auth token, booking
src/data/                  demo users, catalog facts, tax rule, faker builders
tests/ui/                  browser specs
tests/api/                 API specs
.github/workflows/ci.yml   lint, test, report artifact, Pages deploy
docs/user-stories/         agile stories and acceptance criteria
docs/INTERVIEW_NOTES.md    design choices and short answers
docs/ROADMAP.md            what v2 would add
```

## Run it locally

Node 20 or newer. This repo pins Node 22 in `.nvmrc`.

```bash
npm install
npx playwright install --with-deps
npm test
```

A `.env` file is optional. Copy `.env.example` only if you want to point the suite at a different host. The committed defaults are the public demo apps.

Open the HTML report after a run:

```bash
npm run report
```

List every test without running them:

```bash
npx playwright test --list
```

## Tags and scripts

Every test is `@regression`. A small happy-path set is also `@smoke`. UI tests are `@ui`. API tests are `@api`.

| Script                    | What it runs                                |
| ------------------------- | ------------------------------------------- |
| `npm test`                | All 4 projects                              |
| `npm run test:ui`         | Chromium, Firefox, and WebKit               |
| `npm run test:api`        | API project only                            |
| `npm run test:smoke`      | Tests tagged `@smoke`                       |
| `npm run test:regression` | Tests tagged `@regression` (the full suite) |
| `npm run lint`            | ESLint                                      |
| `npm run format`          | Prettier write                              |
| `npm run report`          | Open the last HTML report                   |

`npm run test:smoke` still uses every project, so each UI smoke test runs on three browsers. For a quicker check before a demo:

```bash
npx playwright test --grep @smoke --project=chromium --project=api
```

The order-total story on one browser:

```bash
npx playwright test tests/ui/order-total.spec.ts --project=chromium
```

## CI and the HTML report

GitHub Actions runs on:

- every push to `main`
- every pull request to `main`
- a nightly schedule at 06:00 UTC
- `workflow_dispatch` (the Run workflow button)

The test job lints, checks formatting, typechecks, installs the browsers with their system libraries, and runs the suite. On CI, a failed test is retried twice. A trace, screenshot, and video are kept only when a test fails.

The HTML report is uploaded as the `playwright-report` artifact on every run, including failed runs. On `main` only, the same report is deployed to GitHub Pages.

### Manual step before the Pages link works

GitHub does not let an action turn Pages on by itself. After this workflow is on `main`:

1. Open the repo **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Save.

The next green run on `main` publishes the report at:

https://asiya59.github.io/playwright-typescript-framework/

If the repo is private, make it public (or enable Pages for private repos on your plan) so a recruiter can open the link. No repository secrets are required. The demo usernames and passwords are public.

If the deploy job sits on "Waiting for review", open **Settings → Environments → github-pages** and remove required reviewers.

## More detail

- [Interview notes](docs/INTERVIEW_NOTES.md) — why the design looks like this, and short answers to likely questions
- [Roadmap](docs/ROADMAP.md) — accessibility, visual checks, contract tests, Docker, sharding, more apps
