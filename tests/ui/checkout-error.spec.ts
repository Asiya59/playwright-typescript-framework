import { buildCustomer } from '../../src/data/customerBuilder';
import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('checkout error', { tag: ['@ui', '@regression'] }, () => {
  test('closes a missing-field error and then places the order', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const customer = buildCustomer();

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await expect(loggedInPage).toHaveURL(/\/checkout-step-one\.html/);
    await expect(inventoryPage.title).toHaveText('Checkout: Your Information');

    await test.step('an empty form shows the first-name error', async () => {
      await checkoutPage.continue();

      await expect(checkoutPage.error).toHaveText('Error: First Name is required');
      await expect(checkoutPage.errorCloseButton).toBeVisible();
    });

    await test.step('closing the error stays on the customer form', async () => {
      await checkoutPage.errorCloseButton.click();

      // Closing the banner removes the message. It does not cancel checkout.
      await expect(checkoutPage.error).toHaveCount(0);
      await expect(loggedInPage).toHaveURL(/\/checkout-step-one\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Your Information');
      await expect(checkoutPage.completeHeader).toHaveCount(0);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });

    await test.step('the same form can still place the order', async () => {
      await checkoutPage.fillCustomer(customer);
      await checkoutPage.continue();

      await expect(loggedInPage).toHaveURL(/\/checkout-step-two\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Overview');
      await expect(checkoutPage.item(backpack.name)).toBeVisible();
      await expect(checkoutPage.error).toHaveCount(0);

      await checkoutPage.finish();

      await expect(loggedInPage).toHaveURL(/\/checkout-complete\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Complete!');
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.completeText).toHaveText(
        'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
      );
      await expect(inventoryPage.cartBadge).toHaveCount(0);
    });
  });
});
