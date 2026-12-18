# Login and session

[Catalog](../README.md)

A shopper signs in to SauceDemo, is told why a sign-in failed, can close that error and try again, signs out, and is sent back to the login form when a shop page is opened with no session. The username and the password are case-sensitive. The same letters in a different case are refused, and the exact pair still signs in.

|            |                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [SauceDemo](https://www.saucedemo.com)                                                                                                                                                                                                                               |
| Role       | Shopper                                                                                                                                                                                                                                                              |
| Specs      | [`tests/ui/login.spec.ts`](../../tests/ui/login.spec.ts), [`tests/ui/login-dismiss.spec.ts`](../../tests/ui/login-dismiss.spec.ts), [`tests/ui/session.spec.ts`](../../tests/ui/session.spec.ts), [`tests/ui/login-case.spec.ts`](../../tests/ui/login-case.spec.ts) |
| Runs on    | Chromium, Firefox, and WebKit                                                                                                                                                                                                                                        |
| Stories    | 6                                                                                                                                                                                                                                                                    |
| Test cases | 8                                                                                                                                                                                                                                                                    |

Every SauceDemo account on this demo shares the password `secret_sauce`. The standard shopper is `standard_user`. Tests that are not about the login form itself start already signed in as that user.

## US-UI-LOGIN-01 Sign in with a valid account

As a shopper,
I want to sign in with my username and password,
so that I can see the products for sale.

### Acceptance criteria

1. **Given** I am on the login page, **when** I sign in as `standard_user`, **then** I land on `/inventory.html` and the heading is "Products".

### Test cases

| ID              | Title                          | Type     | Priority | Preconditions                 | Steps                                                                                  | Expected result                                          | Automated      | Spec                                                                             |
| --------------- | ------------------------------ | -------- | -------- | ----------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------- |
| TC-UI-LOGIN-001 | Logs in with the standard user | Positive | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Sign in as `standard_user` with password `secret_sauce`. | The URL is `/inventory.html`. The heading is "Products". | Yes (`@smoke`) | [`login.spec.ts`](../../tests/ui/login.spec.ts) `logs in with the standard user` |

## US-UI-LOGIN-02 Be told why sign-in failed

As a shopper,
I want a clear error when I cannot sign in,
so that I know whether the account is locked, the password is wrong, or a field is empty.

### Acceptance criteria

1. **Given** I am on the login page, **when** I sign in as `locked_out_user`, **then** I see "Epic sadface: Sorry, this user has been locked out."
2. **Given** I am on the login page, **when** I sign in with a username that is not a real account, **then** I see "Epic sadface: Username and password do not match any user in this service".
3. **Given** I am on the login page, **when** I submit with both fields empty, **then** I see "Epic sadface: Username is required". **When** I fill only the username and submit again, **then** I see "Epic sadface: Password is required".

### Test cases

| ID              | Title                                                 | Type     | Priority | Preconditions                 | Steps                                                                                                                                                           | Expected result                                                                                                                                                                | Automated | Spec                                                                                                    |
| --------------- | ----------------------------------------------------- | -------- | -------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------- |
| TC-UI-LOGIN-002 | Shows an error for the locked out user                | Negative | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Sign in as `locked_out_user` with password `secret_sauce`.                                                                        | The error is "Epic sadface: Sorry, this user has been locked out."                                                                                                             | Yes       | [`login.spec.ts`](../../tests/ui/login.spec.ts) `shows an error for the locked out user`                |
| TC-UI-LOGIN-003 | Shows an error for a bad username and password        | Negative | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Sign in as `not_a_real_user` with password `secret_sauce`.                                                                        | The error is "Epic sadface: Username and password do not match any user in this service". The password in this test is the real demo password. The username is not an account. | Yes       | [`login.spec.ts`](../../tests/ui/login.spec.ts) `shows an error for a bad username and password`        |
| TC-UI-LOGIN-004 | Shows an error when the username or password is empty | Negative | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Click Login with both fields empty.<br>3. Fill the username with `standard_user` and click Login again. Leave the password empty. | After step 2 the error is "Epic sadface: Username is required". After step 3 the error is "Epic sadface: Password is required".                                                | Yes       | [`login.spec.ts`](../../tests/ui/login.spec.ts) `shows an error when the username or password is empty` |

## US-UI-LOGIN-03 Sign out

As a shopper,
I want to log out from the menu,
so that the next person at this browser has to sign in.

### Acceptance criteria

1. **Given** I am signed in on the products page, **when** I log out from the menu, **then** the login button is visible and the URL is no longer the products page.

### Test cases

| ID              | Title                  | Type     | Priority | Preconditions                                      | Steps                                                              | Expected result                                                    | Automated | Spec                                                                     |
| --------------- | ---------------------- | -------- | -------- | -------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------ |
| TC-UI-LOGIN-005 | Logs out from the menu | Positive | High     | Signed in as `standard_user` on `/inventory.html`. | 1. Confirm the products page is open.<br>2. Log out from the menu. | The login button is visible. The URL does not contain `inventory`. | Yes       | [`login.spec.ts`](../../tests/ui/login.spec.ts) `logs out from the menu` |

## US-UI-LOGIN-04 Keep shop pages behind the login form

As a shopper who is not signed in,
I want the inventory and the cart to send me back to login,
so that those pages are not readable without a session.

### Acceptance criteria

1. **Given** this browser has no session, **when** I open `/inventory.html`, **then** I am not left on that URL, the login button is visible, and the error names `/inventory.html`.
2. **Given** this browser has no session, **when** I open `/cart.html`, **then** I am not left on that URL, the login button is visible, and the error names `/cart.html`.

### Test cases

| ID              | Title                                             | Type     | Priority | Preconditions                    | Steps                                               | Expected result                                                                                                                                                                                                                                            | Automated | Spec                                                                                                    |
| --------------- | ------------------------------------------------- | -------- | -------- | -------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| TC-UI-LOGIN-006 | Sends a signed-out shopper back to the login form | Negative | High     | A fresh browser with no session. | 1. Open `/inventory.html`.<br>2. Open `/cart.html`. | After step 1 the URL is not the inventory page, the login button is visible, and the error is "Epic sadface: You can only access '/inventory.html' when you are logged in." After step 2 the same is true for `/cart.html`, and the error names that path. | Yes       | [`session.spec.ts`](../../tests/ui/session.spec.ts) `sends a signed-out shopper back to the login form` |

## US-UI-LOGIN-05 Close a failed sign-in and try again

As a shopper,
I want to close a sign-in error and try again,
so that a wrong username does not leave the form stuck.

### Acceptance criteria

1. **Given** I sign in as `not_a_real_user` with password `secret_sauce`, **then** the error is "Epic sadface: Username and password do not match any user in this service".
2. **When** I close that error, **then** the message is gone, the login button is still visible, and the URL is not the products page.
3. **When** I then sign in as `standard_user`, **then** I land on `/inventory.html` and the heading is "Products".

The close control is `data-test="error-button"`. Closing it removes the error. It does not sign the shopper in.

### Test cases

| ID              | Title                                                  | Type     | Priority | Preconditions                 | Steps                                                                                                                                                                          | Expected result                                                                                                                                                                                                                                                                        | Automated | Spec                                                                                                                     |
| --------------- | ------------------------------------------------------ | -------- | -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------ |
| TC-UI-LOGIN-007 | Hides the login error when it is closed, then signs in | Negative | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Sign in as `not_a_real_user` with password `secret_sauce`.<br>3. Close the error.<br>4. Sign in as `standard_user` with password `secret_sauce`. | After step 2 the error is "Epic sadface: Username and password do not match any user in this service". After step 3 the error is gone, the login button is visible, and the URL does not contain `inventory`. After step 4 the URL is `/inventory.html` and the heading is "Products". | Yes       | [`login-dismiss.spec.ts`](../../tests/ui/login-dismiss.spec.ts) `hides the login error when it is closed, then signs in` |

## US-UI-LOGIN-06 Reject a password or username in the wrong case

As a shopper,
I want a username or password that differs only by case to be refused,
so that I know the sign-in check is exact.

### Acceptance criteria

1. **Given** I am on the login page, **when** I sign in as `STANDARD_USER` with password `secret_sauce`, **then** the error is "Epic sadface: Username and password do not match any user in this service" and I am not on the products page.
2. **When** I sign in as `standard_user` with password `SECRET_SAUCE`, **then** the same error is shown and I am still not on the products page.
3. **When** I sign in as `standard_user` with password `secret_sauce`, **then** I land on `/inventory.html` and the heading is "Products".

A username that is not an account at all is [TC-UI-LOGIN-003](#us-ui-login-02-be-told-why-sign-in-failed). This case uses the real account. Only the case changes, and the exact pair still works afterwards.

### Test cases

| ID              | Title                                                    | Type     | Priority | Preconditions                 | Steps                                                                                                                                                                                                                | Expected result                                                                                                                                                                                                                                     | Automated | Spec                                                                                                                 |
| --------------- | -------------------------------------------------------- | -------- | -------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------- |
| TC-UI-LOGIN-008 | Rejects a username or password that differs only by case | Negative | High     | The shopper is not signed in. | 1. Open the login page.<br>2. Sign in as `STANDARD_USER` with password `secret_sauce`.<br>3. Sign in as `standard_user` with password `SECRET_SAUCE`.<br>4. Sign in as `standard_user` with password `secret_sauce`. | After steps 2 and 3 the error is "Epic sadface: Username and password do not match any user in this service" and the URL does not contain `inventory`. After step 4 the URL is `/inventory.html`, the heading is "Products", and the error is gone. | Yes       | [`login-case.spec.ts`](../../tests/ui/login-case.spec.ts) `rejects a username or password that differs only by case` |
