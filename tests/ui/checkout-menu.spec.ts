import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('checkout menu', { tag: ['@ui', '@regression'] }, () => {
  test('returns to the products from checkout and keeps the cart', async ({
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
    await expect(inventoryPage.title).toHaveText('Checkout: Your Information');

    await inventoryPage.openAllItems();

    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
    await expect(checkoutPage.completeHeader).toHaveCount(0);

    await inventoryPage.openCart();

    await expect(loggedInPage).toHaveURL(/\/cart\.html/);
    await expect(inventoryPage.title).toHaveText('Your Cart');
    await expect(cartPage.itemNames).toHaveText([backpack.name]);
  });
});
