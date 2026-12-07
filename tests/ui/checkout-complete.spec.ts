import { buildCustomer } from '../../src/data/customerBuilder';
import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('checkout complete', { tag: ['@ui', '@regression'] }, () => {
  test('returns home to an empty cart after the order is placed', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    const customer = buildCustomer();

    await test.step('buy the backpack', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillCustomer(customer);
      await checkoutPage.continue();
      await checkoutPage.finish();

      await expect(loggedInPage).toHaveURL(/\/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.completeText).toHaveText(
        'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
      );
    });

    await test.step('back home clears the cart', async () => {
      // The thank-you page is not enough. The paid item must not still be in the cart.
      await checkoutPage.backHome();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveCount(0);
      await expect(inventoryPage.removeButton(backpack.slug)).toHaveCount(0);

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveCount(0);
      await expect(inventoryPage.cartBadge).toHaveCount(0);
    });
  });
});
