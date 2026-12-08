# Roadmap

v1 is small on purpose. Every file should be explainable in an interview. The items below are the next pieces, in the order I would add them. None of them are started.

## Accessibility with axe

Add `@axe-core/playwright` and a spec that opens the inventory page, runs `AxeBuilder`, and fails on serious violations.

It fits as `tests/ui/accessibility.spec.ts`. It should run in the Chromium project only at first, because that is enough to catch a missing name or a bad contrast issue, and it keeps the other browsers fast.

I would not block the smoke tag on it until the known SauceDemo issues are either fixed in assertions (`disableRules` only with a written reason) or accepted as known bugs. A noisy accessibility test that everyone ignores is worse than no test.

## Visual regression

Add a screenshot check for the inventory page and the checkout confirmation. Playwright's `toHaveScreenshot()` stores a baseline PNG next to the spec.

Baselines differ by browser and by operating system, so I would take them on the Linux CI image and run the visual project in CI only. Local runs on a Mac would not update those files.

This stays out of v1 because the first PR would be full of PNGs, and a one-pixel font change should not be the thing I have to explain before I have explained the page objects.

## Contract tests

Restful Booker has no official schema file we control. The Zod schemas in `src/api/schemas.ts` are a hand-written contract.

The next step is an OpenAPI document checked into `contracts/booking.yaml`, and a check that the Zod schemas and a live response still agree with that file. A tool such as `zod-to-openapi`, or a Pact consumer test if a real provider team existed, would do the job.

I would add this when a second consumer starts calling the same API. One client and one suite do not need a contract broker yet. The Zod checks already fail the build when a field changes type.

## Docker

A `Dockerfile` based on the official Playwright image (`mcr.microsoft.com/playwright`) would have Node, the browsers, and the system libraries already installed. `docker compose run tests` would be the command in CI and on a laptop that does not want a local browser install.

v1 uses `npx playwright install --with-deps` on the GitHub runner instead. That is one line in the workflow and it is easier to walk through. Docker is worth it when teammates have different operating systems and "works on my machine" starts costing time.

## Sharding

When the suite is too slow for one machine, split it with Playwright's `--shard=1/4` flag. Each shard is a matrix job in GitHub Actions. Each job uploads a blob report. A final job runs `playwright merge-reports` and publishes one HTML report to Pages.

The suite has 60 cases and finishes on one runner with two workers. Sharding would add merge logic before there is a speed problem. I would do it when a third app, or the visual tests, push the run past about ten minutes.

## More apps

The pattern is not special to SauceDemo.

- Another UI target would be a new folder `tests/ui-<app>` and a new project with its own `baseURL` and page objects. The fixtures file can grow a second logged-in fixture, or a second fixtures file, so the SauceDemo login does not leak into the new app.
- Another API would be a second client next to `BookingClient`, with its own schemas. The `api` project can run both, as long as each client uses its own base URL instead of assuming one global host.

I would add a second app only after this suite has stayed green for a while. Two broken demo hosts are not a better portfolio than one stable suite.
