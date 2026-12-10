# Interview notes

Read this the night before a demo. The words are short on purpose, so you can say them out loud.

The suite has 65 test cases. Thirty-seven of them drive SauceDemo in a browser. Twenty-eight of them call Restful Booker over HTTP. CI runs the browser cases on Chromium, Firefox, and WebKit. The readable catalog is [test-scenarios](../test-scenarios/README.md): feature, user story, test case.

## How to demo it in five minutes

1. Open the project and show the folder list. Say: pages, API client, fixtures, specs, config, workflow. If they ask what is covered, open `test-scenarios/README.md` instead of scrolling the spec folder.
2. Open `tests/ui/checkout.spec.ts`. Walk one happy path: add a bag, fill the form, finish, see the thank-you text. If they ask about the price, open [US-01](user-stories/checkout-order-total.md) and `tests/ui/order-total.spec.ts`. That story checks the 8% tax, a two-item total, and both cancel paths.
3. Open `src/pages/CheckoutPage.ts`. Point out that the page object clicks and fills. The spec file is where the expected text lives.
4. Open `tests/api/bookings.spec.ts` and `src/api/schemas.ts`. Show a create call, then the Zod check, then the odd status code (create is 200, delete is 201).
5. Open `.github/workflows/ci.yml`. Show lint, browsers, tests, the report artifact, and the Pages job that runs on main only.
6. If you have wifi, run `npx playwright test --grep @smoke --project=chromium --project=api` and open the report with `npm run report`.

If wifi is bad, `npx playwright test --list` still shows the cases. The GitHub Actions artifact is the backup report.

## Why Playwright and TypeScript

Playwright gives you the browser, the HTTP client, the runner, the report, and the trace viewer in one tool. You do not need a second framework for the API tests.

TypeScript catches a renamed field before the suite runs. The booking body is a type. If a test forgets `totalprice`, the compiler says so.

## Why a page object model

A page object is a class that knows one screen. `LoginPage` knows the username box, the password box, and the login button. The test says `login(users.standard)`. It does not repeat the selectors.

That split helps when the site changes a `data-test` id. You fix the page class, not ten tests.

The tests keep the assertions. `LoginPage` does not decide what the error text should be. When you read a spec, you can see the expected result without opening another file. Some teams put assertions inside page objects. That hides the expected result. This repo keeps them in the spec so a reviewer can read the test top to bottom.

SauceDemo publishes stable `data-test` attributes. Playwright's default test id attribute is `data-testid`, so `playwright.config.ts` sets `testIdAttribute: 'data-test'`. After that, `getByTestId('username')` matches the site. Say this out loud. It is a common stumble.

A few ids are not kebab-case. The checkout fields are `firstName`, `lastName`, and `postalCode`. The menu icon has `data-test="open-menu"`, but the real button sits on top of that image, so logout clicks `getByRole('button', { name: 'Open Menu' })`. Use the accessible name when the test id is on the wrong element.

The standard shopper tests use `standard_user` only. `performance_glitch_user`, `problem_user`, `error_user`, and `visual_user` are broken on purpose, so they have their own specs. Those specs lock the known defect. They are not part of `@smoke`. See [Special accounts](../test-scenarios/ui/special-accounts.md).

## Why fixtures

A fixture builds something a test needs, hands it over, and cleans it up.

- `loggedInPage` opens SauceDemo and signs in as `standard_user`. Cart and checkout tests do not copy the login steps.
- `apiClient` is a `BookingClient` wrapped around Playwright's `request` context.
- `authToken` calls `POST /auth` and gives the test the token string.
- `booking` creates a booking and deletes it after the test, even when the test fails.

Tests that check the login screen do not ask for `loggedInPage`, so they still see the form.

Playwright also has built-in fixtures. `page` is a fresh browser page. `request` is an HTTP client. Our fixtures sit on top of those.

A fixture is better than a `beforeEach` that always logs in, because the login only happens when the test asks for it. Login tests and API tests stay fast and honest.

The token is created per test, not shared by the whole worker. That costs one extra HTTP call. It also means one test cannot break the token for the next test. If someone asks how you would speed it up, say: a worker-scoped fixture, or `storageState` for the UI login. Both are easy to add later. v1 favors tests that are obvious.

## Why a typed API client

`BookingClient` is a small class. Each method is one endpoint: auth, create, get, put, patch, delete. It sets the headers and the URL. It returns the raw response.

The tests assert the status and the body. The client does not swallow a 403 and throw a generic error. That matters here because the API is a bit strange, and you want to be able to say the real contract:

- `POST /auth` returns **200** for a bad password. The body is `{ "reason": "Bad credentials" }`. There is no token. A test that only checks "status is 200" would pass for the wrong reason.
- `POST /booking` returns **200**, not 201.
- `DELETE /booking/:id` returns **201** and the plain text `Created`.
- `PUT` and `PATCH` need the token as a cookie: `Cookie: token=...`. It is not a Bearer header.
- A bad or missing token returns **403** and the text `Forbidden`.
- A missing booking returns **404** and the text `Not Found`.
- We send `Accept: application/json` so the body is JSON we can parse.

The bad-token test also reads the booking again. The update was rejected, and the old name is still there. That is stronger than only checking the status.

## Why schema checks

A status code says the call completed. It does not say the JSON has the fields the app needs.

Zod checks the shape at runtime: `token` is a non-empty string, `bookingid` is a positive number, dates look like `yyyy-mm-dd`, `depositpaid` is a boolean. `z.infer` turns the same schema into the TypeScript type, so the builder and the tests share one description.

Unknown extra fields are allowed. If the API adds an optional field, the suite should not fall over. If `totalprice` comes back as a string, the test fails with a path and a message, which is easier to explain than a deep-equal dump.

## Why faker builders

`buildCustomer()` and `buildBooking()` make a new person each run. Tests do not all depend on the name "Jane Doe", and two parallel booking tests do not fight over the same first name.

The builder accepts overrides when a test needs one field to be exact. The PATCH test does that: it changes only `firstname` and then checks the other fields stayed put.

Checkout does not care which name you type. The product name and the backpack price do matter, so those live in `src/data/products.ts` as fixed catalog facts.

## Why this CI setup

The workflow has two jobs.

The first job checks out the repo, installs Node from `.nvmrc`, installs dependencies, installs the browsers with system libraries (`npx playwright install --with-deps`), lints, checks Prettier, typechecks, and runs the tests. It uploads the HTML report as an artifact even when tests fail, so you can open a red run.

The second job deploys that report to GitHub Pages. It runs only on `main`, not on pull requests. The test job is allowed to read the repo and write the npm cache. Only the deploy job has `pages: write`.

Triggers:

- `push` and `pull_request` to `main` so a change is tested before it lands
- `schedule` at 06:00 UTC so a broken demo site shows up before the work day
- `workflow_dispatch` so you can start a run from the Actions tab before an interview

GitHub sets `CI=true` on the runner. The Playwright config sees that and turns retries on. You do not hard-code a retry count inside the workflow.

Pages will not publish until someone sets **Settings → Pages → Source** to **GitHub Actions**. The action cannot flip that switch for you. Say that if an interviewer asks why the link 404s on a brand-new repo.

## Why retries, traces, screenshots, and video

Retries are 2 on CI and 0 on your laptop. Locally you want the first failure, so you can fix it. On CI, a public demo host sometimes hiccups. One retry separates a blip from a real bug. Retries are not a substitute for a fixed test. If a test needs all three tries every night, it is flaky and should be fixed or removed.

`trace: 'retain-on-failure'` records a trace and keeps it only when the test fails. The trace shows each action, the DOM, and the network. `screenshot: 'only-on-failure'` and `video: 'retain-on-failure'` do the same for a picture and a recording. You open them from the HTML report. You do not record everything on green runs, because that is slow and noisy.

`forbidOnly` is on in CI. If someone commits `test.only`, the run fails instead of quietly skipping the other tests.

## How flakiness is avoided

- No `waitForTimeout`. A click waits until the target is visible and still. The logout link is the example: the menu animates, and `click()` waits for it.
- Assertions that should retry use Playwright's web-first checks (`toHaveText`, `toHaveURL`, `toBeVisible`) or `expect.poll` for the sorted product list.
- Each UI test gets a new browser context. Tests do not share a cart.
- API tests build their own bookings and delete them afterwards.
- Workers on CI are capped at 2 so we do not hammer the public API.
- The slow and broken SauceDemo users are not mixed into the standard shopper tests. They have their own specs. The glitch-user spec waits for the slow catalog instead of sleeping.

## Questions you may be asked

**Why not put the selectors in the test?**
You can, for a tiny script. Once five tests use the same button, a page object keeps the selector in one place. The test stays a story: log in, add a bag, check out.

**What is the difference between a page object and a fixture?**
The page object knows the screen. The fixture builds the page object, and sometimes does the login, then throws it away after the test. The fixture is about setup and cleanup. The page object is about the UI.

**Why three browsers?**
SauceDemo is a simple React app, but a real job still asks "did you run it anywhere but Chrome?" Firefox and WebKit are two extra projects in the config. The same specs run in each. The API project is separate so those tests do not pay for a browser startup.

**How does a tag work?**
A test can carry `tag: '@smoke'`. A `describe` block can carry tags too, and they add together. `npm run test:smoke` is `playwright test --grep @smoke`. Smoke is the short happy path: login, add to cart, checkout, get a token, create a booking. Everything is also `@regression`, so the regression script is the full suite.

**Why check the schema if you already check the status?**
Because this API returns 200 when the password is wrong. Status is not the whole contract. The schema fails if `depositpaid` is the string `"true"` instead of a boolean. That bug would slip past `response.ok()`.

**How do you send the token?**
`POST /auth` returns `{ token }`. Update, partial update, and delete send `Cookie: token=<value>`. The client method `withToken` is the only place that header is built.

**What would you do if Restful Booker is down during the interview?**
Say so. It is a free Heroku app and it sleeps. Show the spec, the client, and a past green run from Actions. Do not pretend a red API test is a code bug if the host is returning 503. The UI suite can still run on its own with `npm run test:ui`.

**How do you debug a failed CI run?**
Open the job log for the assertion message. Download the `playwright-report` artifact and open `index.html`. The failed test has a trace, a screenshot, and a video. The trace is usually enough.

**Aren't retries hiding bugs?**
They can, if you ignore them. Look at the report: a test that passed on retry is marked as flaky. If the same test is flaky every night, fix the test or drop it. Retries are there for a host that blips, not for a race you hope goes away.

**How would you speed the UI tests up?**
Log in once, save `storageState`, and reuse the session. The login spec would still log in through the form. The cart and checkout specs would start already signed in. That is the next small change, not a rewrite.

**How would you run this in parallel across machines?**
Playwright sharding. `--shard=1/3` splits the files. You need a blob report and `playwright merge-reports` if you want one HTML report. That is on the roadmap. v1 uses two workers on one machine, which is enough for this suite.

**Why is the base URL not hard-coded in the tests?**
`page.goto('/')` uses the project base URL. The UI projects point at SauceDemo. The API project points at Restful Booker. `src/config/env.ts` reads `UI_BASE_URL` and `API_BASE_URL`, and falls back to those public hosts. CI sets the same values in the workflow so a reader can see where the traffic goes. A local `.env` can point at a different host without a code change. `.env` is gitignored. `.env.example` is the sample.

**What would you add next?**
See [ROADMAP.md](ROADMAP.md). The short version: axe for accessibility, a screenshot diff, a contract check against an OpenAPI file, a Docker image so the browsers are already installed, sharding when the suite grows, and one more app so the pattern is not tied to a single demo site.
