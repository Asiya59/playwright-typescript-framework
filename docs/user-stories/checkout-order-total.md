# US-01: Review the order total before paying

Catalog ID: [US-UI-CHECKOUT-03](../../test-scenarios/ui/checkout.md). This page keeps the pricing rules and the worked examples. The test-case table for the whole suite, including these six cases, lives in [test scenarios](../../test-scenarios/README.md).

|       |                                        |
| ----- | -------------------------------------- |
| Story | US-01, also US-UI-CHECKOUT-03          |
| App   | [SauceDemo](https://www.saucedemo.com) |
| Role  | Shopper                                |
| Spec  | `tests/ui/order-total.spec.ts`         |

## User story

As a shopper,
I want the checkout overview to show my item total, the sales tax, and the amount I will be charged,
so that I can confirm the price before I pay.

## Pricing rules

These are fixed on the public demo store.

- Catalog prices do not change. The backpack is $29.99, the bike light is $9.99, and the fleece jacket is $49.99.
- Sales tax is 8% of the combined item total, not a separate rate per line.
- The tax is rounded to the nearest cent the same way the store renders it: `(itemTotal * 0.08).toFixed(2)`. Eight percent of $29.99 is $2.3992, which the overview shows as $2.40.
- Shipping is free. The overview says "Free Pony Express Delivery!" and that amount is not added to the total.
- The payment line reads "SauceCard #31337".
- The order total is the item total plus the rounded tax.
- A missing customer field blocks the overview. The shopper does not see a tax or an order total until the form is valid.
- Cancel does not place the order, and it does not empty the cart.
  - Cancel on the customer form returns to the cart.
  - Cancel on the overview returns to the product list.

`tests/ui/checkout.spec.ts` already covers a one-item purchase and the three required-field messages (first name, then last name, then postal code). This story adds the money checks, and the paths that must not take payment.

## Worked examples

| Cart                                                     | Item total |   Tax | Order total |
| -------------------------------------------------------- | ---------: | ----: | ----------: |
| Sauce Labs Backpack                                      |     $29.99 | $2.40 |      $32.39 |
| Backpack and Sauce Labs Fleece Jacket                    |     $79.98 | $6.40 |      $86.38 |
| Backpack and bike light, after the bike light is removed |     $29.99 | $2.40 |      $32.39 |

The same figures are the expected values in `tests/ui/order-total.spec.ts`. `src/data/orderSummary.ts` is the rule that produces them from the catalog prices in `src/data/products.ts`.

## Acceptance criteria

### AC-1. One product shows the item total, the tax, and the order total

**Given** I am signed in as the standard shopper
**And** my cart contains one Sauce Labs Backpack at $29.99
**When** I enter a valid name and postal code and continue
**Then** I am on the checkout overview
**And** the backpack is listed at $29.99
**And** the payment line reads "SauceCard #31337"
**And** the shipping line reads "Free Pony Express Delivery!"
**And** the item total is $29.99
**And** the tax is $2.40
**And** the order total is $32.39
**When** I finish the order
**Then** I see "Thank you for your order!"
**And** the cart is empty

### AC-2. Two products are summed before tax

**Given** I am signed in as the standard shopper
**And** my cart contains the backpack ($29.99) and the fleece jacket ($49.99)
**When** I continue to the overview with a valid customer
**Then** both products are listed at their catalog prices
**And** the item total is $79.98
**And** the tax is $6.40
**And** the order total is $86.38

### AC-3. Removing an item recalculates the total

**Given** I am signed in as the standard shopper
**And** my cart contains the backpack ($29.99) and the bike light ($9.99)
**When** I remove the bike light and continue to the overview
**Then** the bike light is not listed
**And** the backpack is still listed
**And** the item total is $29.99
**And** the tax is $2.40
**And** the order total is $32.39

### AC-4. A missing postal code blocks the overview

**Given** I am signed in as the standard shopper
**And** my cart contains one backpack
**And** I am on the customer form
**When** I enter a first and last name and continue without a postal code
**Then** I stay on the customer form
**And** I see "Error: Postal Code is required"
**And** no tax and no order total are shown
**When** I enter a postal code and continue
**Then** the overview shows the backpack totals from AC-1 (item total $29.99, tax $2.40, order total $32.39)

### AC-5. Cancel on the customer form does not place the order

**Given** I am signed in as the standard shopper
**And** my cart contains one backpack
**And** I am on the customer form
**When** I click Cancel
**Then** I return to the cart
**And** the backpack is still in the cart
**And** I do not see "Thank you for your order!"

### AC-6. Cancel on the overview does not place the order

**Given** I am signed in as the standard shopper
**And** I am on the overview for one backpack
**And** the order total is $32.39
**When** I click Cancel
**Then** I return to the product list
**And** I do not see "Thank you for your order!"
**And** the cart badge still shows 1
**And** the cart still contains the backpack

## Traceability

| Acceptance criterion | Test in `tests/ui/order-total.spec.ts`                              |
| -------------------- | ------------------------------------------------------------------- |
| AC-1                 | AC-1 shows the item total, tax, and order total for one backpack    |
| AC-2                 | AC-2 sums the item total, tax, and order total for two products     |
| AC-3                 | AC-3 recalculates the order total after an item is removed          |
| AC-4                 | AC-4 blocks the overview until the postal code is entered           |
| AC-5                 | AC-5 keeps the cart when checkout is cancelled on the customer form |
| AC-6                 | AC-6 keeps the cart when checkout is cancelled on the overview      |

Each test is tagged `@ui` and `@regression`. They run on Chromium, Firefox, and WebKit with the other shop tests. They are not part of `@smoke`. Smoke stays the short happy path in `tests/ui/checkout.spec.ts`.

Run just this story on one browser:

```bash
npx playwright test tests/ui/order-total.spec.ts --project=chromium
```

## Out of scope

- Promo codes, quantity fields, and a tax rate the shopper can change. The demo has none of these.
- The three empty-field messages in order. `tests/ui/checkout.spec.ts` already walks first name, last name, then postal code. AC-4 checks the postal-code gate again only to prove the overview, and its total, stay hidden until the form is valid.
- `performance_glitch_user` and `problem_user`. Those accounts are slow or broken on purpose.
