import { buildCustomer } from '../../src/data/customerBuilder';
import { expect, test } from '../../src/fixtures/test';

test.describe('empty cart checkout', { tag: ['@ui', '@regression'] }, () => {
  test('checks out with no items and shows a zero item total', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const customer = buildCustomer();

    await test.step('the cart starts empty', async () => {
      await expect(inventoryPage.cartBadge).toHaveCount(0);

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveCount(0);
    });

    await test.step('checkout still opens the customer form', async () => {
      await cartPage.checkout();

      await expect(loggedInPage).toHaveURL(/\/checkout-step-one\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Your Information');
    });

    await test.step('the overview lists nothing and a zero total', async () => {
      await checkoutPage.fillCustomer(customer);
      await checkoutPage.continue();

      await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Overview');
      await expect(checkoutPage.itemNames).toHaveCount(0);
      // An empty item total drops the cents. Tax and the amount due still show them.
      // orderSummary() would print "Item total: $0.00", which is not what this page shows.
      await expect(checkoutPage.itemTotal).toHaveText('Item total: $0');
      await expect(checkoutPage.tax).toHaveText('Tax: $0.00');
      await expect(checkoutPage.orderTotal).toHaveText('Total: $0.00');
    });

    await test.step('finish still confirms the order', async () => {
      await checkoutPage.finish();

      await expect(loggedInPage).toHaveURL(/\/checkout-complete\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Complete!');
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.completeText).toHaveText(
        'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
      );
    });

    await test.step('back home leaves the cart empty', async () => {
      await checkoutPage.backHome();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveCount(0);

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(cartPage.itemNames).toHaveCount(0);
    });
  });
});
