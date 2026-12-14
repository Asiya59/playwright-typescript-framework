# Shopping cart

[Catalog](../README.md)

A signed-in shopper adds products, removes them, and checks that the cart survives a reload. Each line shows a quantity of 1 and the price from the shelf, including when two products cost the same. A line also opens that product, and Back to products returns to the list rather than to the cart. Two further cases lock demo behavior that is easy to get wrong: the cart stays in the browser when a different account signs in, and Reset App State is what actually clears it.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [SauceDemo](https://www.saucedemo.com)                                                                                                                                                                                                                                                                                                                                                                                              |
| Role       | Shopper, already signed in as `standard_user` unless a case says otherwise                                                                                                                                                                                                                                                                                                                                                          |
| Specs      | [`cart.spec.ts`](../../tests/ui/cart.spec.ts), [`cart-contents.spec.ts`](../../tests/ui/cart-contents.spec.ts), [`cart-price.spec.ts`](../../tests/ui/cart-price.spec.ts), [`cart-reload.spec.ts`](../../tests/ui/cart-reload.spec.ts), [`cart-handoff.spec.ts`](../../tests/ui/cart-handoff.spec.ts), [`reset-app-state.spec.ts`](../../tests/ui/reset-app-state.spec.ts), [`cart-item.spec.ts`](../../tests/ui/cart-item.spec.ts) |
| Runs on    | Chromium, Firefox, and WebKit                                                                                                                                                                                                                                                                                                                                                                                                       |
| Stories    | 7                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Test cases | 8                                                                                                                                                                                                                                                                                                                                                                                                                                   |

## US-UI-CART-01 Add a product to the cart

As a shopper,
I want to add a product from the list and see it in the cart,
so that I know the item is saved before I check out.

### Acceptance criteria

1. **Given** I am on the products page, **when** I add the Sauce Labs Backpack, **then** that row shows Remove, the cart badge is 1, and the cart lists the backpack.

### Test cases

| ID             | Title                       | Type     | Priority | Preconditions                                      | Steps                                                                      | Expected result                                                                             | Automated      | Spec                                                                        |
| -------------- | --------------------------- | -------- | -------- | -------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------- |
| TC-UI-CART-001 | Adds a backpack to the cart | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Add the Sauce Labs Backpack from the product list.<br>2. Open the cart. | Remove is visible on the backpack. The cart badge is 1. The cart lists Sauce Labs Backpack. | Yes (`@smoke`) | [`cart.spec.ts`](../../tests/ui/cart.spec.ts) `adds a backpack to the cart` |

## US-UI-CART-02 Remove a product from the cart

As a shopper,
I want to remove one product without losing the others,
so that I can change my mind before I pay.

### Acceptance criteria

1. **Given** the cart contains only the backpack, **when** I remove it on the cart page, **then** the cart has no line for that backpack and the cart badge is gone.
2. **Given** the cart contains the backpack, the bolt t-shirt, and the onesie, in that order, **when** I continue shopping, **then** I am back on the products page and the badge is still 3.
3. **When** I remove the bolt t-shirt from the list, **then** the badge is 2 and the cart lists the backpack and the onesie only.

### Test cases

| ID             | Title                                             | Type     | Priority | Preconditions                                      | Steps                                                                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                                                              | Automated | Spec                                                                                                                |
| -------------- | ------------------------------------------------- | -------- | -------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-002 | Removes a backpack from the cart                  | Positive | High     | Signed in on `/inventory.html`.                    | 1. Add the Sauce Labs Backpack.<br>2. Open the cart and confirm the backpack is listed.<br>3. Remove the backpack on the cart page.                                                                 | The cart has no Sauce Labs Backpack line. The cart badge is not shown.                                                                                                                                                                                                                                                       | Yes       | [`cart.spec.ts`](../../tests/ui/cart.spec.ts) `removes a backpack from the cart`                                    |
| TC-UI-CART-003 | Keeps the other items when one product is removed | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Add the backpack, the bolt t-shirt, and the onesie, in that order.<br>2. Open the cart.<br>3. Continue shopping.<br>4. Remove the bolt t-shirt from the product list.<br>5. Open the cart again. | After step 1 the badge is 3. The cart lists the three names in the order they were added. Continue shopping returns to `/inventory.html` with the badge still 3 and Remove still on all three. After the shirt is removed, the badge is 2, the shirt no longer shows Remove, and the cart lists the backpack and the onesie. | Yes       | [`cart-contents.spec.ts`](../../tests/ui/cart-contents.spec.ts) `keeps the other items when one product is removed` |

## US-UI-CART-03 Keep the cart after a reload

As a shopper,
I want the cart to still be there after I reload the page,
so that a refresh does not drop the item I just added.

### Acceptance criteria

1. **Given** I added the backpack, **when** I reload the products page, **then** the badge is still 1, Remove is still on the backpack, and the cart still lists it.

### Test cases

| ID             | Title                                         | Type     | Priority | Preconditions                   | Steps                                                                                | Expected result                                                                                                                                                                                         | Automated | Spec                                                                                                        |
| -------------- | --------------------------------------------- | -------- | -------- | ------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-004 | Keeps the backpack in the cart after a reload | Positive | Medium   | Signed in on `/inventory.html`. | 1. Add the Sauce Labs Backpack.<br>2. Reload the products page.<br>3. Open the cart. | Before and after the reload, the badge is 1 and Remove is visible. After the reload the URL is still `/inventory.html`. The cart URL is `/cart.html`, the backpack is listed, and the badge is still 1. | Yes       | [`cart-reload.spec.ts`](../../tests/ui/cart-reload.spec.ts) `keeps the backpack in the cart after a reload` |

## US-UI-CART-04 See who the cart belongs to

As a shopper,
I want to know whether my cart is tied to my account or to this browser,
so that I am not surprised when someone else signs in here.

### Acceptance criteria

1. **Given** `standard_user` has the backpack and the bike light in the cart, **when** that shopper logs out and `visual_user` signs in on the same browser, **then** the badge is still 2 and the cart still lists both products, in the order they were added.

Logout drops the session. On this demo it does not empty the cart. Reset App State is the action that empties it (see US-UI-CART-05). The next account on this browser inherits the items. This case checks the cart only. It does not check the `visual_user` photos. Those are [US-UI-ACCOUNT-06](special-accounts.md).

### Test cases

| ID             | Title                                           | Type | Priority | Preconditions                                      | Steps                                                                                                       | Expected result                                                                                                                                                                                                                                                                                                                                                    | Automated | Spec                                                                                                            |
| -------------- | ----------------------------------------------- | ---- | -------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-005 | Keeps the cart when a different shopper logs in | Edge | Medium   | Signed in as `standard_user` on `/inventory.html`. | 1. Add the backpack and the bike light.<br>2. Log out.<br>3. Sign in as `visual_user`.<br>4. Open the cart. | After the adds, the badge is 2 and both rows show Remove. Logout shows the login button and leaves the inventory URL. After `visual_user` signs in, the URL is `/inventory.html`, the heading is "Products", the badge is 2, and both rows still show Remove. The cart heading is "Your Cart", the lines are the backpack then the bike light, and the badge is 2. | Yes       | [`cart-handoff.spec.ts`](../../tests/ui/cart-handoff.spec.ts) `keeps the cart when a different shopper logs in` |

## US-UI-CART-05 Clear the cart with Reset App State

As a shopper,
I want Reset App State to empty the cart,
so that I can start over without removing each item.

### Acceptance criteria

1. **Given** the cart contains the backpack and the bike light, **when** I choose Reset App State, **then** the badge disappears, the cart page lists nothing, and the product list shows Add for both items again.

### Test cases

| ID             | Title                                   | Type     | Priority | Preconditions                   | Steps                                                                                                               | Expected result                                                                                                                                                                                                                                                                           | Automated | Spec                                                                                                          |
| -------------- | --------------------------------------- | -------- | -------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-006 | Clears the cart when app state is reset | Positive | High     | Signed in on `/inventory.html`. | 1. Add the backpack and the bike light.<br>2. Choose Reset App State.<br>3. Open the cart.<br>4. Continue shopping. | After the adds, the badge is 2 and both rows show Remove. Reset removes the badge. The cart URL is `/cart.html`, the heading is "Your Cart", and there are no item names. Back on `/inventory.html` the heading is "Products", the badge is still gone, and neither product shows Remove. | Yes       | [`reset-app-state.spec.ts`](../../tests/ui/reset-app-state.spec.ts) `clears the cart when app state is reset` |

## US-UI-CART-06 See the quantity and the shelf price

As a shopper,
I want each cart line to show a quantity of 1 and the price from the product list,
so that two products with the same price stay two lines.

### Acceptance criteria

1. **Given** I add the backpack ($29.99), the bolt t-shirt ($15.99), and the red t-shirt ($15.99), **when** I open the cart, **then** the badge is 3 and the lines are those three products in that order.
2. **Then** each line shows quantity 1, and the prices are $29.99, $15.99, and $15.99.

SauceDemo sells one of each product. The quantity cell is `data-test="item-quantity"`. The two shirts share a price, so the cart must not collapse them into one line.

### Test cases

| ID             | Title                                                    | Type     | Priority | Preconditions                                      | Steps                                                                            | Expected result                                                                                                                                                                             | Automated | Spec                                                                                                                 |
| -------------- | -------------------------------------------------------- | -------- | -------- | -------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-007 | Shows a quantity of one and the shelf price on each line | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Add the backpack, the bolt t-shirt, and the red t-shirt.<br>2. Open the cart. | The badge is 3. The cart URL is `/cart.html` and the heading is "Your Cart". The lines are those three names, in that order. Each quantity is 1. The prices are $29.99, $15.99, and $15.99. | Yes       | [`cart-price.spec.ts`](../../tests/ui/cart-price.spec.ts) `shows a quantity of one and the shelf price on each line` |

## US-UI-CART-07 Open a product from the cart

As a shopper,
I want a cart line to open that product, and Back to products to return me to the list,
so that leaving the product does not drop me back in the cart.

### Acceptance criteria

1. **Given** the cart contains the backpack and the bike light, **when** I open the bike light line, **then** I am on `/inventory-item.html?id=0` and the name and price are the bike light.
2. **When** I choose Back to products, **then** I am on the product list, the badge is still 2, and the cart still lists both products in the order they were added.

The product list opens a product by its name too. This case starts from the cart. The back control on the item page always goes to the inventory. It does not return to the cart.

### Test cases

| ID             | Title                                             | Type     | Priority | Preconditions                                      | Steps                                                                                                                                                  | Expected result                                                                                                                                                                                                                                                                                                                                                             | Automated | Spec                                                                                                        |
| -------------- | ------------------------------------------------- | -------- | -------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| TC-UI-CART-008 | Opens a cart line and returns to the product list | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Add the backpack and the bike light.<br>2. Open the cart.<br>3. Open the bike light line.<br>4. Choose Back to products.<br>5. Open the cart again. | The badge is 2. The cart URL is `/cart.html`, the heading is "Your Cart", and the lines are the backpack then the bike light. The item page is `/inventory-item.html?id=0`, with the back button, the bike light name, and $9.99. Back to products returns to `/inventory.html`, heading "Products", badge 2, and Remove on both products. The cart still lists both lines. | Yes       | [`cart-item.spec.ts`](../../tests/ui/cart-item.spec.ts) `opens a cart line and returns to the product list` |
