import type { CheckoutPage } from '../../src/pages/CheckoutPage';
import { buildCustomer } from '../../src/data/customerBuilder';
import { orderSummary, type OrderSummary } from '../../src/data/orderSummary';
import { backpack, bikeLight, fleeceJacket } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

/**
 * US-01. Dollar amounts are the worked examples in
 * docs/user-stories/checkout-order-total.md.
 * orderSummary() is the 8% tax rule. These objects lock the examples to that rule,
 * and the assertions below lock the overview to the same labels.
 */
const oneBackpack: OrderSummary = {
  itemTotal: 'Item total: $29.99',
  tax: 'Tax: $2.40',
  total: 'Total: $32.39',
};

const backpackAndFleece: OrderSummary = {
  itemTotal: 'Item total: $79.98',
  tax: 'Tax: $6.40',
  total: 'Total: $86.38',
};

async function expectOverviewTotals(
  checkoutPage: CheckoutPage,
  summary: OrderSummary,
): Promise<void> {
  await expect(checkoutPage.itemTotal).toHaveText(summary.itemTotal);
  await expect(checkoutPage.tax).toHaveText(summary.tax);
  await expect(checkoutPage.orderTotal).toHaveText(summary.total);
}

// The purchase and the three required-field messages live in checkout.spec.ts.
// This file checks the amount, and the paths that must not take payment.
test.describe('checkout order total', { tag: ['@ui', '@regression'] }, () => {
  test('AC-1 shows the item total, tax, and order total for one backpack', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const summary = orderSummary([backpack]);
    expect(summary).toEqual(oneBackpack);

    await test.step('review one backpack', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillCustomer(buildCustomer());
      await checkoutPage.continue();
    });

    await test.step('check the price the shopper will pay', async () => {
      await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
      await expect(checkoutPage.item(backpack.name)).toBeVisible();
      await expect(checkoutPage.linePrice(backpack.priceLabel)).toBeVisible();
      await expect(checkoutPage.paymentInfo).toHaveText('SauceCard #31337');
      await expect(checkoutPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
      await expectOverviewTotals(checkoutPage, summary);
    });

    await test.step('finish and leave an empty cart', async () => {
      await checkoutPage.finish();
      await expect(loggedInPage).toHaveURL(/\/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(inventoryPage.cartBadge).toHaveCount(0);
    });
  });

  test('AC-2 sums the item total, tax, and order total for two products', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const summary = orderSummary([backpack, fleeceJacket]);
    expect(summary).toEqual(backpackAndFleece);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.addProduct(fleeceJacket.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(buildCustomer());
    await checkoutPage.continue();

    await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
    await expect(checkoutPage.item(backpack.name)).toBeVisible();
    await expect(checkoutPage.item(fleeceJacket.name)).toBeVisible();
    await expect(checkoutPage.linePrice(backpack.priceLabel)).toBeVisible();
    await expect(checkoutPage.linePrice(fleeceJacket.priceLabel)).toBeVisible();
    await expectOverviewTotals(checkoutPage, summary);
  });

  test('AC-3 recalculates the order total after an item is removed', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    // Both items would be $39.98, tax $3.20, total $43.18. Removing the light drops that.
    const summary = orderSummary([backpack]);
    expect(summary).toEqual(oneBackpack);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.addProduct(bikeLight.slug);
    await inventoryPage.openCart();
    await expect(cartPage.item(bikeLight.name)).toBeVisible();

    await cartPage.remove(bikeLight.slug);
    await expect(cartPage.item(bikeLight.name)).toHaveCount(0);

    await cartPage.checkout();
    await checkoutPage.fillCustomer(buildCustomer());
    await checkoutPage.continue();

    await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
    await expect(checkoutPage.item(backpack.name)).toBeVisible();
    await expect(checkoutPage.item(bikeLight.name)).toHaveCount(0);
    await expectOverviewTotals(checkoutPage, summary);
  });

  test('AC-4 blocks the overview until the postal code is entered', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const customer = buildCustomer();
    const summary = orderSummary([backpack]);
    expect(summary).toEqual(oneBackpack);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await test.step('a missing postal code does not reveal a total', async () => {
      await checkoutPage.firstNameInput.fill(customer.firstName);
      await checkoutPage.lastNameInput.fill(customer.lastName);
      await checkoutPage.continue();

      await expect(loggedInPage).toHaveURL(/\/checkout-step-one\.html/);
      await expect(checkoutPage.error).toHaveText('Error: Postal Code is required');
      await expect(checkoutPage.tax).toHaveCount(0);
      await expect(checkoutPage.orderTotal).toHaveCount(0);
    });

    await test.step('a postal code reveals the backpack total', async () => {
      await checkoutPage.postalCodeInput.fill(customer.postalCode);
      await checkoutPage.continue();

      await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
      await expect(checkoutPage.error).toHaveCount(0);
      await expectOverviewTotals(checkoutPage, summary);
    });
  });

  test('AC-5 keeps the cart when checkout is cancelled on the customer form', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(loggedInPage).toHaveURL(/\/checkout-step-one\.html/);

    await checkoutPage.cancel();

    await expect(loggedInPage).toHaveURL(/\/cart\.html/);
    await expect(cartPage.item(backpack.name)).toBeVisible();
    await expect(checkoutPage.completeHeader).toHaveCount(0);
  });

  test('AC-6 keeps the cart when checkout is cancelled on the overview', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const summary = orderSummary([backpack]);
    expect(summary).toEqual(oneBackpack);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(buildCustomer());
    await checkoutPage.continue();

    await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
    await expectOverviewTotals(checkoutPage, summary);

    await checkoutPage.cancel();

    // Cancel on the overview returns to the product list, not the cart.
    // The backpack stays in the cart either way.
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await expect(checkoutPage.completeHeader).toHaveCount(0);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await expect(loggedInPage).toHaveURL(/\/cart\.html/);
    await expect(cartPage.item(backpack.name)).toBeVisible();
  });
});
