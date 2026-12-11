import { buildCustomer } from '../../src/data/customerBuilder';
import { bikeLight } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// The inventory render blocks the main thread for 5 seconds before it paints.
// These assertions wait for that paint. They are not a fixed sleep.
// Checkout after the paint is the normal speed.
const slowCatalog = { timeout: 20_000 };

test.describe('performance glitch checkout', { tag: ['@ui', '@regression'] }, () => {
  test('completes a checkout after the slow login', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    const customer = buildCustomer();

    await loginPage.goto();
    await loginPage.login(users.glitch);

    await expect(page).toHaveURL(/\/inventory\.html/, slowCatalog);
    await expect(inventoryPage.title).toHaveText('Products', slowCatalog);

    // The bike light, not the backpack. The glitch-user spec already adds the backpack
    // and stops on the cart. This one finishes an order.
    await inventoryPage.addProduct(bikeLight.slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(customer);
    await checkoutPage.continue();

    await expect(page).toHaveURL(/\/checkout-step-two\.html/);
    await expect(inventoryPage.title).toHaveText('Checkout: Overview');
    await expect(checkoutPage.item(bikeLight.name)).toBeVisible();
    await expect(checkoutPage.itemTotal).toHaveText(`Item total: ${bikeLight.priceLabel}`);

    await checkoutPage.finish();

    await expect(page).toHaveURL(/\/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.completeText).toHaveText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
    );
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
