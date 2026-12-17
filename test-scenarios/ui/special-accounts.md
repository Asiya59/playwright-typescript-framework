# Special accounts

[Catalog](../README.md)

SauceDemo ships a few accounts that are broken on purpose. These cases sign in as those accounts and lock the defect the demo shows today. They are not part of `@smoke`. The standard shopper tests stay on `standard_user`.

If Sauce Labs fixes one of these defects, the matching test will fail. That failure is the signal. It is not a flake.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [SauceDemo](https://www.saucedemo.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Role       | Shopper on a known-bad demo account                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Password   | `secret_sauce` for every account                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Specs      | [`error-user.spec.ts`](../../tests/ui/error-user.spec.ts), [`error-user-remove.spec.ts`](../../tests/ui/error-user-remove.spec.ts), [`error-user-checkout.spec.ts`](../../tests/ui/error-user-checkout.spec.ts), [`glitch-user.spec.ts`](../../tests/ui/glitch-user.spec.ts), [`glitch-sort.spec.ts`](../../tests/ui/glitch-sort.spec.ts), [`glitch-checkout.spec.ts`](../../tests/ui/glitch-checkout.spec.ts), [`glitch-logout.spec.ts`](../../tests/ui/glitch-logout.spec.ts), [`problem-user.spec.ts`](../../tests/ui/problem-user.spec.ts), [`problem-checkout.spec.ts`](../../tests/ui/problem-checkout.spec.ts), [`problem-item.spec.ts`](../../tests/ui/problem-item.spec.ts), [`visual-user.spec.ts`](../../tests/ui/visual-user.spec.ts), [`visual-sort.spec.ts`](../../tests/ui/visual-sort.spec.ts), [`problem-item-url.spec.ts`](../../tests/ui/problem-item-url.spec.ts) |
| Runs on    | Chromium, Firefox, and WebKit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Stories    | 13                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Test cases | 13                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

`visual_user` is also used in [TC-UI-CART-005](cart.md), after `standard_user` logs out, to show the cart stays in the browser. That case does not check the photos. [TC-UI-ACCOUNT-006](#us-ui-account-06-see-the-one-broken-photo-on-the-list) checks the default list, where the backpack is first. [TC-UI-ACCOUNT-011](#us-ui-account-11-keep-the-broken-photo-in-the-first-slot) checks the same photo after a price sort.

## US-UI-ACCOUNT-01 Hear that sorting failed

As a shopper signed in as `error_user`,
I want the sort control to tell me it failed,
so that I know the product list did not change.

### Acceptance criteria

1. **Given** I am on the products page and the names are A to Z, **when** I sort by price low to high, **then** an alert says "Sorting is broken! This error has been reported to Backtrace.", the sort control stays on A to Z, and the names do not move.

### Test cases

| ID                | Title                                               | Type     | Priority | Preconditions                 | Steps                                                                             | Expected result                                                                                                                                                                                                             | Automated | Spec                                                                                                            |
| ----------------- | --------------------------------------------------- | -------- | -------- | ----------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-001 | Reports a failure and does not reorder the products | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `error_user`.<br>2. Sort by price low to high and accept the alert. | The products page opens and the heading is "Products". The names are A to Z before and after the sort. The alert text is "Sorting is broken! This error has been reported to Backtrace." The sort control value stays `az`. | Yes       | [`error-user.spec.ts`](../../tests/ui/error-user.spec.ts) `reports a failure and does not reorder the products` |

## US-UI-ACCOUNT-02 See a remove that does not remove

As a shopper signed in as `error_user`,
I want a failed remove on the product list to leave the cart alone,
so that I can still remove the item from the cart page.

### Acceptance criteria

1. **Given** the cart contains the backpack and the bike light, **when** I click Remove on the bike light on the product list, **then** the page throws "Failed to remove item from cart." and both items stay.
2. **When** I open the cart, **then** both products are listed.
3. **When** I remove the backpack on the cart page, **then** only the bike light remains and the badge is 1.

The sort defect is an alert. This one is an uncaught page error, and the click still returns.

### Test cases

| ID                | Title                                                        | Type     | Priority | Preconditions                 | Steps                                                                                                                                                                                             | Expected result                                                                                                                                                                                                                                                                                                        | Automated | Spec                                                                                                                                   |
| ----------------- | ------------------------------------------------------------ | -------- | -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-002 | Leaves the product in the cart when remove fails on the list | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `error_user`.<br>2. Add the backpack and the bike light.<br>3. Click Remove on the bike light on the product list.<br>4. Open the cart.<br>5. Remove the backpack on the cart page. | Sign-in reaches the products page. The badge is 2 after the adds. The list remove throws "Failed to remove item from cart." The badge stays 2 and both Remove buttons stay. The cart lists the backpack and then the bike light. Removing the backpack on the cart page leaves the bike light and sets the badge to 1. | Yes       | [`error-user-remove.spec.ts`](../../tests/ui/error-user-remove.spec.ts) `leaves the product in the cart when remove fails on the list` |

## US-UI-ACCOUNT-03 Reach the catalog after the slow login

As a shopper signed in as `performance_glitch_user`,
I want the normal product list to show up after the slow login,
so that I can still add an item once the page has painted.

### Acceptance criteria

1. **Given** I sign in as `performance_glitch_user`, **when** the inventory finishes painting, **then** the heading is "Products" and the names are the standard A-to-Z list.
2. **When** I add the backpack, **then** the badge is 1 and the cart lists that backpack.

The inventory render blocks the main thread for about five seconds. The test waits up to 20 seconds for the URL, the heading, and the names. It does not sleep for a fixed time.

### Test cases

| ID                | Title                                           | Type | Priority | Preconditions                 | Steps                                                                                                                         | Expected result                                                                                                                                                                                                                            | Automated | Spec                                                                                                          |
| ----------------- | ----------------------------------------------- | ---- | -------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-003 | Shows the standard catalog after the slow login | Edge | Medium   | The shopper is not signed in. | 1. Sign in as `performance_glitch_user`.<br>2. Wait for the products page to paint.<br>3. Add the backpack and open the cart. | The URL becomes `/inventory.html`, the heading is "Products", and the names are A to Z. The badge is 1 and Remove is visible on the backpack. The cart URL is `/cart.html`, the heading is "Your Cart", and the only line is the backpack. | Yes       | [`glitch-user.spec.ts`](../../tests/ui/glitch-user.spec.ts) `shows the standard catalog after the slow login` |

## US-UI-ACCOUNT-04 See the broken product photos

As a shopper signed in as `problem_user`,
I want the broken images to be obvious,
so that a fix to the photos is visible in this suite.

### Acceptance criteria

1. **Given** I sign in as `problem_user`, **when** the product list loads, **then** every image alt is still the real product name, in A-to-Z order, and every image source is the same broken file (the path contains `sl-404`).

### Test cases

| ID                | Title                                   | Type     | Priority | Preconditions                 | Steps                                                                                    | Expected result                                                                                                                                                                                                           | Automated | Spec                                                                                                    |
| ----------------- | --------------------------------------- | -------- | -------- | ----------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-004 | Shows the broken image on every product | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `problem_user`.<br>2. Read the image alts and sources on the product list. | The URL is `/inventory.html` and the heading is "Products". The six alts equal the A-to-Z product names. All six sources are the same URL, and that URL contains `sl-404`. The hash in the filename is allowed to change. | Yes       | [`problem-user.spec.ts`](../../tests/ui/problem-user.spec.ts) `shows the broken image on every product` |

## US-UI-ACCOUNT-05 Be blocked when the last name will not stay in its field

As a shopper signed in as `problem_user`,
I want checkout to stop when the last name does not stay in the last-name field,
so that I do not pay with a form the site itself rejects.

### Acceptance criteria

1. **Given** I am checking out with the backpack, and the first name is `Amy` and the postal code is `12345`, **when** I type `Zoe` into the last name one character at a time, **then** the last name is empty, the first name is only the last character `e`, and the postal code is unchanged.
2. **When** I continue, **then** I stay on the customer form, I see "Error: Last Name is required", and no item total is shown.

Each key is copied into the first name, so only the last character remains there. The test types one character at a time because filling the field in one shot is not what this defect does.

### Test cases

| ID                | Title                                                        | Type     | Priority | Preconditions                 | Steps                                                                                                                                                                                                                         | Expected result                                                                                                                                                                                                                                                                                                                                                                        | Automated | Spec                                                                                                                                 |
| ----------------- | ------------------------------------------------------------ | -------- | -------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| TC-UI-ACCOUNT-005 | Writes the last name into the first name and blocks checkout | Negative | High     | The shopper is not signed in. | 1. Sign in as `problem_user`.<br>2. Add the backpack and start checkout.<br>3. Fill the first name with `Amy` and the postal code with `12345`.<br>4. Type `Zoe` into the last name, one character at a time.<br>5. Continue. | Sign-in reaches the products page. Checkout is `/checkout-step-one.html`. Before the last name is typed, the first name is `Amy` and the postal code is `12345`. After typing, the last name is empty, the first name is `e`, and the postal code is still `12345`. Continue stays on the customer form, the error is "Error: Last Name is required", and the item total is not shown. | Yes       | [`problem-checkout.spec.ts`](../../tests/ui/problem-checkout.spec.ts) `writes the last name into the first name and blocks checkout` |

## US-UI-ACCOUNT-06 See the one broken photo on the list

As a shopper signed in as `visual_user`,
I want only the backpack photo on the product list to be broken,
so that this account is not confused with `problem_user`, which breaks every photo.

### Acceptance criteria

1. **Given** I sign in as `visual_user`, **when** the product list loads, **then** the menu icon is marked `visual_failure`, the alts are the real names, and only the first image (the backpack) contains `sl-404`.
2. **When** I open the backpack, **then** the item page shows the real name, description, and price, and the photo source contains `sauce-backpack` and does not contain `sl-404`.

The menu icon carries the marker. The button on top of it does not. The item page still serves the real backpack photo.

### Test cases

| ID                | Title                                              | Type     | Priority | Preconditions                 | Steps                                                                                                                             | Expected result                                                                                                                                                                                                                                                                                                                                                                        | Automated | Spec                                                                                                             |
| ----------------- | -------------------------------------------------- | -------- | -------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-006 | Breaks only the backpack photo on the product list | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `visual_user`.<br>2. Read the menu icon, the image alts, and the image sources.<br>3. Open the Sauce Labs Backpack. | The URL is `/inventory.html` and the heading is "Products". The menu icon's class contains `visual_failure`. The alts are the A-to-Z names. Exactly one source contains `sl-404`, and it is the first image. The item page shows the back button, URL id 4, the backpack name, description, and $29.99. The item image source contains `sauce-backpack` and does not contain `sl-404`. | Yes       | [`visual-user.spec.ts`](../../tests/ui/visual-user.spec.ts) `breaks only the backpack photo on the product list` |

## US-UI-ACCOUNT-07 Land on the next product

As a shopper signed in as `problem_user`,
I want a product link to open the next id,
so that this account is not confused with `visual_user`, whose backpack link opens the backpack.

### Acceptance criteria

1. **Given** I am on the products page, **when** I open the Sauce Labs Backpack, **then** the page is item 5, the Sauce Labs Fleece Jacket, with that jacket's description and $49.99, and the photo source contains `sauce-pullover` and does not contain `sl-404`.
2. **When** I go back and open the Sauce Labs Fleece Jacket, **then** the page is item 6, named "ITEM NOT FOUND", the description is the "could not be completed as dialled" recording, the price is `$√-1`, and the photo source contains `sl-404`.

Each link adds one to the real item id. The backpack is id 4, so it opens id 5. The fleece is id 5, so it opens id 6, which is not a product. The list photos are still TC-UI-ACCOUNT-004. A real item page shows that item's photo. Only the missing item uses the broken file.

### Test cases

| ID                | Title                                                       | Type     | Priority | Preconditions                 | Steps                                                                                                                                 | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Automated | Spec                                                                                                                        |
| ----------------- | ----------------------------------------------------------- | -------- | -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-007 | Opens the next product, and the fleece opens a missing item | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `problem_user`.<br>2. Open the Sauce Labs Backpack.<br>3. Go back to products.<br>4. Open the Sauce Labs Fleece Jacket. | The products page opens with heading "Products". The backpack opens `/inventory-item.html?id=5` with the fleece name, description, and $49.99. That image alt is the fleece name, and the source contains `sauce-pullover` and does not contain `sl-404`. Back returns to `/inventory.html`. The fleece opens `/inventory-item.html?id=6` with name "ITEM NOT FOUND", the dialled-recording description, price `$√-1`, alt "ITEM NOT FOUND", and a source that contains `sl-404`. | Yes       | [`problem-item.spec.ts`](../../tests/ui/problem-item.spec.ts) `opens the next product, and the fleece opens a missing item` |

## US-UI-ACCOUNT-08 Sort by price after the slow login

As a shopper signed in as `performance_glitch_user`,
I want price sorting to work once the catalog has painted,
so that the slow login does not leave the sort control broken.

### Acceptance criteria

1. **Given** I sign in as `performance_glitch_user`, **when** the inventory finishes painting, **then** the heading is "Products" and the names are the standard A-to-Z list.
2. **When** I sort by price low to high, **then** the sort control value is `lohi` and the prices are `$7.99`, `$9.99`, `$15.99`, `$15.99`, `$29.99`, `$49.99`.

The inventory render blocks the main thread for about five seconds. The test waits up to 20 seconds for the URL, the heading, the names, the sort value, and the prices. It does not sleep for a fixed time. Two shirts both cost `$15.99`, so the test compares prices, not names.

### Test cases

| ID                | Title                                                | Type | Priority | Preconditions                 | Steps                                                                                                                | Expected result                                                                                                                                                                                                                                         | Automated | Spec                                                                                                               |
| ----------------- | ---------------------------------------------------- | ---- | -------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------ |
| TC-UI-ACCOUNT-008 | Sorts by price from low to high after the slow login | Edge | Medium   | The shopper is not signed in. | 1. Sign in as `performance_glitch_user`.<br>2. Wait for the products page to paint.<br>3. Sort by price low to high. | The URL becomes `/inventory.html`, the heading is "Products", and the names are A to Z. After the sort, the control value is `lohi` and the prices are 7.99, 9.99, 15.99, 15.99, 29.99, 49.99. The waits are up to 20 seconds. There is no fixed sleep. | Yes       | [`glitch-sort.spec.ts`](../../tests/ui/glitch-sort.spec.ts) `sorts by price from low to high after the slow login` |

## US-UI-ACCOUNT-09 Be stopped when finish cannot clear the cart

As a shopper signed in as `error_user`,
I want finish to leave the order on the overview when it cannot clear the cart,
so that a failed finish is not treated as a completed order.

### Acceptance criteria

1. **Given** the cart holds the backpack, **when** I type a last name on the customer form, **then** the page reports an error whose message mentions `value`. Continue still opens the overview, because this account skips the last-name required check.
2. **When** I finish, **then** the page reports an error whose message contains `cesetRart`, the URL stays `/checkout-step-two.html`, the confirmation heading is absent, and the cart still lists the backpack.

The last-name failure is a thrown error, the same kind as the list remove. The exact wording of "reading value" differs by browser, so the test checks that the message contains `value`. The finish failure names a method that does not exist. That method name is in the page source, so the test checks for `cesetRart`.

### Test cases

| ID                | Title                                                   | Type     | Priority | Preconditions                 | Steps                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                              | Automated | Spec                                                                                                                                  |
| ----------------- | ------------------------------------------------------- | -------- | -------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-009 | Stays on the overview when finish cannot clear the cart | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `error_user`.<br>2. Add the backpack and start checkout.<br>3. Enter a first name, a last name, and a postal code.<br>4. Continue.<br>5. Finish.<br>6. Open the cart. | Sign-in reaches the products page. The badge is 1. The last-name keystroke throws an error whose message matches `value`, and Continue still opens `/checkout-step-two.html` with heading "Checkout: Overview", the backpack, and item total $29.99. Finish throws an error whose message contains `cesetRart`. The URL stays on the overview, the confirmation heading is absent, and the badge stays 1. The cart still lists the backpack. | Yes       | [`error-user-checkout.spec.ts`](../../tests/ui/error-user-checkout.spec.ts) `stays on the overview when finish cannot clear the cart` |

## US-UI-ACCOUNT-10 Place an order after the slow login

As a shopper signed in as `performance_glitch_user`,
I want to finish checkout once the catalog has painted,
so that the slow login does not block an order.

### Acceptance criteria

1. **Given** I sign in as `performance_glitch_user`, **when** the inventory finishes painting, **then** the URL is `/inventory.html` and the heading is "Products".
2. **When** I order the bike light, **then** the overview lists that item at $9.99, finish opens the thank-you page, and the cart badge is gone.

The inventory render blocks the main thread for about five seconds. The test waits up to 20 seconds for the URL and the heading. It does not sleep for a fixed time. Checkout after that paint uses the normal timeouts. The glitch-user case adds the backpack and stops on the cart. This case orders the bike light and finishes.

### Test cases

| ID                | Title                                     | Type | Priority | Preconditions                 | Steps                                                                                                                                                                    | Expected result                                                                                                                                                                                                                                                                                                                                                       | Automated | Spec                                                                                                            |
| ----------------- | ----------------------------------------- | ---- | -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-010 | Completes a checkout after the slow login | Edge | Medium   | The shopper is not signed in. | 1. Sign in as `performance_glitch_user`.<br>2. Wait for the products page to paint.<br>3. Add the bike light and check out.<br>4. Enter a generated customer and finish. | The URL becomes `/inventory.html` and the heading is "Products". The waits are up to 20 seconds. The overview is `/checkout-step-two.html`, heading "Checkout: Overview", with the bike light and item total $9.99. Finish opens `/checkout-complete.html`, the heading is "Thank you for your order!", the dispatched sentence is shown, and the cart badge is gone. | Yes       | [`glitch-checkout.spec.ts`](../../tests/ui/glitch-checkout.spec.ts) `completes a checkout after the slow login` |

## US-UI-ACCOUNT-11 Keep the broken photo in the first slot

As a shopper signed in as `visual_user`,
I want a price sort to move the products and leave the broken photo in the first slot,
so that the defect is not mistaken for a photo that belongs to the backpack.

### Acceptance criteria

1. **Given** I sign in as `visual_user`, **when** I sort by price low to high, **then** the sort control value is `lohi`.
2. **Then** the names are the onesie, the bike light, the two $15.99 shirts in either order, the backpack, and the fleece jacket.
3. **Then** only the first image source contains `sl-404`. The backpack, now fifth, uses `sauce-backpack` and does not contain `sl-404`.

On the default list the backpack is first, so the broken file looks like the backpack's photo. That is [TC-UI-ACCOUNT-006](#us-ui-account-06-see-the-one-broken-photo-on-the-list). This case moves the backpack out of the first slot. The broken file stays put, and the backpack's own photo comes back.

The prices painted for this account are not the shelf prices, and they change on each load. This case checks names and photos. It does not check the price text. The two shirts can trade places. The other four positions cannot.

### Test cases

| ID                | Title                                                        | Type     | Priority | Preconditions                 | Steps                                                                                                     | Expected result                                                                                                                                                                                                                                                                                                                                                                                                        | Automated | Spec                                                                                                                       |
| ----------------- | ------------------------------------------------------------ | -------- | -------- | ----------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-011 | Leaves the broken photo in the first slot after a price sort | Negative | Medium   | The shopper is not signed in. | 1. Sign in as `visual_user`.<br>2. Sort by price low to high.<br>3. Read the names and the image sources. | The URL is `/inventory.html` and the heading is "Products". The sort value is `lohi`. The first name is the onesie and the second is the bike light. The next two names are the bolt shirt and the red shirt, in either order. The fifth name is the backpack and the sixth is the fleece. Only the first image source contains `sl-404`. The backpack source contains `sauce-backpack` and does not contain `sl-404`. | Yes       | [`visual-sort.spec.ts`](../../tests/ui/visual-sort.spec.ts) `leaves the broken photo in the first slot after a price sort` |

## US-UI-ACCOUNT-12 Sign out after the slow login

As a shopper signed in as `performance_glitch_user`,
I want to log out and have the products page close,
so that the slow login does not leave a session behind.

### Acceptance criteria

1. **Given** I sign in as `performance_glitch_user`, **when** the inventory finishes painting, **then** the URL is `/inventory.html` and the heading is "Products".
2. **When** I log out, **then** the login button is visible and the URL is not the products page.
3. **When** I open `/inventory.html` again, **then** I am sent back to the login form and the error names that path.

The inventory render blocks the main thread for about five seconds. The test waits up to 20 seconds for the URL and the heading. It does not sleep. Logout and the later visit use the normal timeouts. [TC-UI-LOGIN-005](login.md) logs out as `standard_user` and does not reopen the products page. [TC-UI-LOGIN-006](login.md) opens that page with a browser that never signed in.

### Test cases

| ID                | Title                                                      | Type | Priority | Preconditions                 | Steps                                                                                                                            | Expected result                                                                                                                                                                                                                                                                                                                                            | Automated | Spec                                                                                                                         |
| ----------------- | ---------------------------------------------------------- | ---- | -------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-012 | Logs out after the slow login and blocks the products page | Edge | Medium   | The shopper is not signed in. | 1. Sign in as `performance_glitch_user`.<br>2. Wait for the products page to paint.<br>3. Log out.<br>4. Open `/inventory.html`. | The URL becomes `/inventory.html` and the heading is "Products". The waits are up to 20 seconds. After logout the login button is visible and the URL does not contain `inventory`. Opening `/inventory.html` leaves that URL, the login button is visible, and the error is "Epic sadface: You can only access '/inventory.html' when you are logged in." | Yes       | [`glitch-logout.spec.ts`](../../tests/ui/glitch-logout.spec.ts) `logs out after the slow login and blocks the products page` |

## US-UI-ACCOUNT-13 Open a product by the id in the address bar

As a shopper signed in as `problem_user`,
I want the item page to show the product whose id is in the URL,
so that I can tell the broken catalog link from a broken item page.

### Acceptance criteria

1. **Given** I sign in as `problem_user`, **when** I open `/inventory-item.html?id=4`, **then** the page is the Sauce Labs Backpack, at $29.99, and the photo source contains `sauce-backpack` and does not contain `sl-404`.
2. **When** I add that product, **then** the badge is 1 and the button is Remove.
3. **When** I open `/inventory-item.html?id=5`, **then** the page is the Sauce Labs Fleece Jacket, the photo source contains `sauce-pullover`, and the badge is still 1.
4. **When** I open the cart, **then** the only line is the backpack.

The catalog link for the backpack opens the fleece, and the fleece link opens item 6. That is [TC-UI-ACCOUNT-007](#us-ui-account-07-land-on-the-next-product). This case types the ids. The list photos for this account are all broken. These two item pages are not.

### Test cases

| ID                | Title                                           | Type | Priority | Preconditions                 | Steps                                                                                                                                                     | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                                         | Automated | Spec                                                                                                                    |
| ----------------- | ----------------------------------------------- | ---- | -------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------- |
| TC-UI-ACCOUNT-013 | Opens the product for the id in the address bar | Edge | Medium   | The shopper is not signed in. | 1. Sign in as `problem_user`.<br>2. Open `/inventory-item.html?id=4`.<br>3. Add the product.<br>4. Open `/inventory-item.html?id=5`.<br>5. Open the cart. | Sign-in reaches `/inventory.html` with heading "Products". Id 4 is the backpack: the name, description, and $29.99 match, the image alt is the backpack name, and the source contains `sauce-backpack` and not `sl-404`. Add to cart makes the badge 1 and shows Remove. Id 5 is the fleece at $49.99, the source contains `sauce-pullover` and not `sl-404`, and the badge stays 1. The cart heading is "Your Cart" and the only line is the backpack. | Yes       | [`problem-item-url.spec.ts`](../../tests/ui/problem-item-url.spec.ts) `opens the product for the id in the address bar` |
