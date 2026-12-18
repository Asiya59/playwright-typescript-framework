# Product catalog

[Catalog](../README.md)

A signed-in shopper sorts the SauceDemo product list, opens a product, and steps through the catalog slider. One case checks that leaving a product drops the sort the shopper just chose. Another waits out the catalog spinner and checks the grid that replaces it. Removing a product on its own page uses a different button from the list, and it leaves the other cart line in place. The long inventory adds shirt and fleece sizes. A size whose id is past the six-product catalog still increments the cart badge, and the cart line has no name. The lazy-load catalog paints six sized products, then appends the next six when its sentinel scrolls into view. Each of the six standard product pages shows that product's name, description, price, and photo. Adding the backpack from its page is a separate case.

|            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App        | [SauceDemo](https://www.saucedemo.com)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Role       | Shopper, already signed in as `standard_user`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Specs      | [`sorting.spec.ts`](../../tests/ui/sorting.spec.ts), [`product-details.spec.ts`](../../tests/ui/product-details.spec.ts), [`sort-return.spec.ts`](../../tests/ui/sort-return.spec.ts), [`catalog-slider.spec.ts`](../../tests/ui/catalog-slider.spec.ts), [`catalog-spinner.spec.ts`](../../tests/ui/catalog-spinner.spec.ts), [`product-remove.spec.ts`](../../tests/ui/product-remove.spec.ts), [`inventory-long.spec.ts`](../../tests/ui/inventory-long.spec.ts), [`catalog-lazy-load.spec.ts`](../../tests/ui/catalog-lazy-load.spec.ts), [`catalog-copy.spec.ts`](../../tests/ui/catalog-copy.spec.ts) |
| Runs on    | Chromium, Firefox, and WebKit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Stories    | 9                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Test cases | 12                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

The six products, in name order from A to Z:

1. Sauce Labs Backpack
2. Sauce Labs Bike Light
3. Sauce Labs Bolt T-Shirt
4. Sauce Labs Fleece Jacket
5. Sauce Labs Onesie
6. Test.allTheThings() T-Shirt (Red)

Z to A is that list reversed. Prices from low to high are 7.99, 9.99, 15.99, 15.99, 29.99, 49.99. High to low is that list reversed. The two shirts both cost 15.99, so a price sort does not assert which shirt comes first.

## US-UI-CATALOG-01 Sort the product list

As a shopper,
I want to sort the products by name or by price,
so that I can find an item without scanning the default list.

### Acceptance criteria

1. **Given** I am on the products page, **when** I sort Z to A and then A to Z, **then** the names are the A-to-Z list above. The list already starts in A-to-Z order, so the test changes the sort and changes it back.
2. **Given** I am on the products page, **when** I sort Z to A, **then** the names are the A-to-Z list reversed.
3. **Given** I am on the products page, **when** I sort price low to high, **then** the prices are 7.99, 9.99, 15.99, 15.99, 29.99, 49.99.
4. **Given** I am on the products page, **when** I sort price high to low, **then** the prices are 49.99, 29.99, 15.99, 15.99, 9.99, 7.99.

### Test cases

| ID                | Title                                    | Type     | Priority | Preconditions                   | Steps                                              | Expected result                                          | Automated | Spec                                                                                           |
| ----------------- | ---------------------------------------- | -------- | -------- | ------------------------------- | -------------------------------------------------- | -------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-001 | Sorts products by name from A to Z       | Positive | High     | Signed in on `/inventory.html`. | 1. Sort by name Z to A.<br>2. Sort by name A to Z. | The product names equal the A-to-Z list in this feature. | Yes       | [`sorting.spec.ts`](../../tests/ui/sorting.spec.ts) `sorts products by name from A to Z`       |
| TC-UI-CATALOG-002 | Sorts products by name from Z to A       | Positive | High     | Signed in on `/inventory.html`. | 1. Sort by name Z to A.                            | The product names equal the A-to-Z list reversed.        | Yes       | [`sorting.spec.ts`](../../tests/ui/sorting.spec.ts) `sorts products by name from Z to A`       |
| TC-UI-CATALOG-003 | Sorts products by price from low to high | Positive | High     | Signed in on `/inventory.html`. | 1. Sort by price low to high.                      | The prices are 7.99, 9.99, 15.99, 15.99, 29.99, 49.99.   | Yes       | [`sorting.spec.ts`](../../tests/ui/sorting.spec.ts) `sorts products by price from low to high` |
| TC-UI-CATALOG-004 | Sorts products by price from high to low | Positive | High     | Signed in on `/inventory.html`. | 1. Sort by price high to low.                      | The prices are 49.99, 29.99, 15.99, 15.99, 9.99, 7.99.   | Yes       | [`sorting.spec.ts`](../../tests/ui/sorting.spec.ts) `sorts products by price from high to low` |

## US-UI-CATALOG-02 Open a product and add it from that page

As a shopper,
I want to open a product, read it, and add it from that page,
so that I can decide before it goes into the cart.

### Acceptance criteria

1. **Given** I am on the products page, **when** I open the Sauce Labs Backpack, **then** I am on `/inventory-item.html?id=4` and the name, description, and price match the catalog.
2. **When** I add it to the cart, **then** the button becomes Remove and the cart badge is 1.
3. **When** I go back to the products page, **then** that item still shows Remove, and the cart lists the backpack.

The backpack price is $29.99. The description is "carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection."

### Test cases

| ID                | Title                                         | Type     | Priority | Preconditions                                      | Steps                                                                                                  | Expected result                                                                                                                                                                                                                                                                                              | Automated | Spec                                                                                                                |
| ----------------- | --------------------------------------------- | -------- | -------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-005 | Opens the backpack and adds it from that page | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Open Sauce Labs Backpack.<br>2. Add it to the cart.<br>3. Go back to products.<br>4. Open the cart. | The item page shows the back button, URL id 4, the backpack name, the description above, and $29.99. After adding, Remove is visible and the badge is 1. Back on the list, the URL is `/inventory.html`, the heading is "Products", and Remove is still on the backpack. The cart shows Sauce Labs Backpack. | Yes       | [`product-details.spec.ts`](../../tests/ui/product-details.spec.ts) `opens the backpack and adds it from that page` |

## US-UI-CATALOG-03 Drop the price sort when a product is closed

As a shopper,
I want to know whether my sort is still applied after I open a product and come back,
so that the list I return to is not a surprise.

### Acceptance criteria

1. **Given** I sorted by price high to low, **when** I open the first product (the fleece jacket, $49.99) and go back to products, **then** the sort control is back to A to Z and the names are the A-to-Z list.

This is how SauceDemo behaves today. The test locks that reset.

### Test cases

| ID                | Title                                                     | Type | Priority | Preconditions                   | Steps                                                                                         | Expected result                                                                                                                                                                                                                                                                         | Automated | Spec                                                                                                                    |
| ----------------- | --------------------------------------------------------- | ---- | -------- | ------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-006 | Restores name order after a price sort and a product page | Edge | Medium   | Signed in on `/inventory.html`. | 1. Sort by price high to low.<br>2. Open Sauce Labs Fleece Jacket.<br>3. Go back to products. | After the sort, the control value is `hilo` and the prices are high to low. The item page shows the back button, an item URL, the fleece name, and $49.99. After going back, the URL is `/inventory.html`, the heading is "Products", the sort value is `az`, and the names are A to Z. | Yes       | [`sort-return.spec.ts`](../../tests/ui/sort-return.spec.ts) `restores name order after a price sort and a product page` |

## US-UI-CATALOG-04 Step through the catalog slider

As a shopper,
I want each dot on the catalog slider to show one product,
so that I can browse the carousel one item at a time.

### Acceptance criteria

1. **Given** I am on the products page, **when** I open the catalog slider, **then** the URL is `/dynamic-catalog-slider.html` and the menu is hidden from assistive tech (`aria-hidden="true"`).
2. **When** I click each dot in order, **then** that dot is active and the name and price match the slide list below.

The slide order is not A to Z and it is not by price:

1. Sauce Labs Bike Light — $9.99
2. Sauce Labs Bolt T-Shirt — $15.99
3. Sauce Labs Onesie — $7.99
4. Test.allTheThings() T-Shirt (Red) — $15.99
5. Sauce Labs Backpack — $29.99
6. Sauce Labs Fleece Jacket — $49.99

### Test cases

| ID                | Title                     | Type     | Priority | Preconditions                   | Steps                                                                | Expected result                                                                                                                                                | Automated | Spec                                                                                          |
| ----------------- | ------------------------- | -------- | -------- | ------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-007 | Shows one product per dot | Positive | Medium   | Signed in on `/inventory.html`. | 1. Open the catalog slider.<br>2. Click each dot from first to last. | The URL is `/dynamic-catalog-slider.html` and the menu has `aria-hidden="true"`. Each dot becomes active and shows the name and price in the slide list above. | Yes       | [`catalog-slider.spec.ts`](../../tests/ui/catalog-slider.spec.ts) `shows one product per dot` |

## US-UI-CATALOG-05 See the products after the catalog spinner

As a shopper,
I want the spinner catalog to replace its loading state with the six products,
so that I can read every name and price once the grid is ready.

### Acceptance criteria

1. **Given** I am on the products page, **when** I open the catalog spinner, **then** the URL is `/dynamic-catalog-spinner.html`, the menu is hidden from assistive tech (`aria-hidden="true"`), and a loading spinner is visible with accessible name "Loading".
2. **When** the spinner finishes, **then** it is gone and the grid shows the six products below, each with its price. The order matches the slider. It is not A to Z and it is not by price.

The spinner hides itself after a short delay, at most a few seconds. The test waits for each product name. It does not sleep for a fixed time.

1. Sauce Labs Bike Light — $9.99
2. Sauce Labs Bolt T-Shirt — $15.99
3. Sauce Labs Onesie — $7.99
4. Test.allTheThings() T-Shirt (Red) — $15.99
5. Sauce Labs Backpack — $29.99
6. Sauce Labs Fleece Jacket — $49.99

### Test cases

| ID                | Title                                            | Type     | Priority | Preconditions                   | Steps                        | Expected result                                                                                                                                                                                                                                                   | Automated | Spec                                                                                                                   |
| ----------------- | ------------------------------------------------ | -------- | -------- | ------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-008 | Shows the six products after the loading spinner | Positive | Medium   | Signed in on `/inventory.html`. | 1. Open the catalog spinner. | The URL is `/dynamic-catalog-spinner.html`, the heading is "Dynamic Catalog - Spinner", and the menu has `aria-hidden="true"`. The spinner is visible with accessible name "Loading", then it is gone. Each grid cell shows the name and price in the list above. | Yes       | [`catalog-spinner.spec.ts`](../../tests/ui/catalog-spinner.spec.ts) `shows the six products after the loading spinner` |

## US-UI-CATALOG-06 Remove a product from its own page

As a shopper,
I want Remove on a product page to take that item out of the cart,
so that I do not have to go back to the list or the cart to drop it.

### Acceptance criteria

1. **Given** the cart contains the backpack and the bike light, **when** I open the backpack and click Remove, **then** the button becomes Add to cart and the badge is 1.
2. **When** I go back to the products page, **then** the backpack shows Add to cart, the bike light shows Remove, and the cart lists only the bike light.

The list and the cart put the product slug in the button id (`remove-sauce-labs-backpack`). This page uses `data-test="remove"` and `data-test="add-to-cart"`. Adding from this page is [US-UI-CATALOG-02](#us-ui-catalog-02-open-a-product-and-add-it-from-that-page). This case is the remove, and it must leave the other line alone.

### Test cases

| ID                | Title                                                      | Type     | Priority | Preconditions                                      | Steps                                                                                                                                | Expected result                                                                                                                                                                                                                                                                                                                                                                                          | Automated | Spec                                                                                                                           |
| ----------------- | ---------------------------------------------------------- | -------- | -------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| TC-UI-CATALOG-009 | Removes the backpack on its page and leaves the bike light | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Add the backpack and the bike light.<br>2. Open the backpack.<br>3. Click Remove.<br>4. Go back to products.<br>5. Open the cart. | The badge is 2 after the adds. The item page is `/inventory-item.html?id=4` and shows the backpack name and Remove. After Remove, Add to cart is visible, Remove is gone, and the badge is 1. Back on `/inventory.html` the heading is "Products", the badge is 1, the backpack shows Add to cart, and the bike light shows Remove. The cart heading is "Your Cart" and the only line is the bike light. | Yes       | [`product-remove.spec.ts`](../../tests/ui/product-remove.spec.ts) `removes the backpack on its page and leaves the bike light` |

## US-UI-CATALOG-07 Sort the sized catalog and see an unknown size in the cart

As a shopper,
I want the long product list to sort by name and by price, and I want to know what the cart does with a size it cannot name,
so that a sized shirt is not treated as one of the six standard products.

### Acceptance criteria

1. **Given** I open `/inventory-long.html`, **then** the heading is "Products" and the 22 names are in A-to-Z order. `Test.allTheThings() T-Shirt (Red) (L)` appears twice.
2. **When** I sort by price from low to high, **then** the prices are $7.99, $9.99, thirteen prices of $15.99, $29.99, and six prices of $49.99.
3. **When** I add Sauce Labs Fleece Jacket (S), **then** that row shows Remove, the extra-small fleece does not, and the badge is 1.
4. **When** I open the cart, **then** the badge is still 1, and the line has no name, no price, and no quantity. The cart looks ids up in the six-product catalog, which stops at id 5. The small fleece is id 6.

Name order follows `localeCompare`, so `(XL)` comes before `(XS)`, and `(XS)` comes before `(XXL)`. The two large red shirts keep their original order because the names are equal.

### Test cases

| ID                | Title                                                                  | Type | Priority | Preconditions                   | Steps                                                                                                                                                    | Expected result                                                                                                                                                                                                                                                                                                                                                                                     | Automated | Spec                                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------- | ---- | -------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| TC-UI-CATALOG-010 | Sorts the sized catalog and leaves an unknown size unnamed in the cart | Edge | Medium   | Signed in on `/inventory.html`. | 1. Open `/inventory-long.html`.<br>2. Read the names.<br>3. Sort by price from low to high.<br>4. Add Sauce Labs Fleece Jacket (S).<br>5. Open the cart. | The URL is `/inventory-long.html` and the heading is "Products". The names are the 22-name A-to-Z list, including two large red shirts. The prices are 7.99, 9.99, thirteen 15.99s, 29.99, and six 49.99s. The small fleece shows Remove, the extra-small fleece does not, and the badge is 1. The cart heading is "Your Cart", the badge is still 1, and the line has no name, price, or quantity. | Yes       | [`inventory-long.spec.ts`](../../tests/ui/inventory-long.spec.ts) `sorts the sized catalog and leaves an unknown size unnamed in the cart` |

## US-UI-CATALOG-08 Load the next products when the catalog is scrolled

As a shopper,
I want the lazy-load catalog to show the first products immediately and the next products when I reach the end,
so that a long list does not all appear at once.

### Acceptance criteria

1. **Given** I open Lazy Load from the menu, **then** the URL is `/dynamic-catalog-lazy-load.html`, the heading is "Dynamic Catalog - Lazy Load", the menu is hidden from assistive tech (`aria-hidden="true"`), and six cards are on the page.
2. **When** each of those cards is scrolled into view, **then** it shows the sized-catalog name and price for that position. The order is the bike light, the extra-small bolt shirt, the onesie, the extra-small red shirt, the backpack, and the extra-small fleece. It is not A to Z.
3. **When** the sentinel under the grid scrolls into view, **then** at least six more cards are added. Those cards are the fleece sizes S through XXL, then the small red shirt, each with its price.

The default 720px viewport fits the first six cards, so the sentinel is already on screen and the next page loads before a test can see the first paint. This case uses a 1280×480 viewport so the sentinel starts below the fold. A card shows its name only after it has been on screen. New cards are inserted above the sentinel, and the test returns to the top so scroll anchoring does not keep asking for another page. The spinner and the slider are separate screens.

### Test cases

| ID                | Title                                             | Type     | Priority | Preconditions                   | Steps                                                                                                                                | Expected result                                                                                                                                                                                                                                                                                                                                                                                                | Automated | Spec                                                                                                                        |
| ----------------- | ------------------------------------------------- | -------- | -------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-011 | Loads the next products when the list is scrolled | Positive | Medium   | Signed in on `/inventory.html`. | 1. Open Lazy Load from the menu.<br>2. Read the first six cards.<br>3. Scroll the sentinel into view.<br>4. Read the next six cards. | The URL is `/dynamic-catalog-lazy-load.html`, the heading is "Dynamic Catalog - Lazy Load", and the menu has `aria-hidden="true"`. The first paint is six cards, in sized-catalog order, from the bike light through the extra-small fleece. After the sentinel is in view there are at least twelve cards. The next six are fleece S, M, L, XL, and XXL, then the small red shirt, each with its shelf price. | Yes       | [`catalog-lazy-load.spec.ts`](../../tests/ui/catalog-lazy-load.spec.ts) `loads the next products when the list is scrolled` |

## US-UI-CATALOG-09 Read the copy on every product page

As a shopper,
I want each product page to show that product's name, description, and price,
so that I can tell the six items apart before I add one.

### Acceptance criteria

1. **Given** I am signed in and the cart is empty, **when** I open each of the six products, **then** the page is `/inventory-item.html?id=<that id>`, the name, description, and price match the shelf, and the photo's alt text is the product name.
2. **When** I go back to products after each one, **then** I am on `/inventory.html`, the heading is "Products", and the cart badge is still absent.

The six pages are the backpack (id 4), the bike light (id 0), the bolt shirt (id 1), the fleece (id 5), the onesie (id 2), and the red shirt (id 3). Adding the backpack from its page is [TC-UI-CATALOG-005](#us-ui-catalog-02-open-a-product-and-add-it-from-that-page). This case does not add anything. The photo check uses the stable part of the image address, not the hash at the end of the file name.

### Test cases

| ID                | Title                                                        | Type     | Priority | Preconditions                                      | Steps                                                                                                | Expected result                                                                                                                                                                                                                                                                                          | Automated | Spec                                                                                                                         |
| ----------------- | ------------------------------------------------------------ | -------- | -------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| TC-UI-CATALOG-012 | Shows the name, description, and price on every product page | Positive | High     | Signed in on `/inventory.html`. The cart is empty. | 1. Open each of the six products.<br>2. Read the name, description, price, and photo.<br>3. Go back. | Each page is `/inventory-item.html` with that product's id. The name, description, and price match the catalog. The photo alt text is the product name, and the image address contains that product's file name. Back on `/inventory.html` the heading is "Products" and the cart badge is still absent. | Yes       | [`catalog-copy.spec.ts`](../../tests/ui/catalog-copy.spec.ts) `shows the name, description, and price on every product page` |
