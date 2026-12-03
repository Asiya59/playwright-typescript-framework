import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart reload', { tag: ['@ui', '@regression'] }, () => {
  test('keeps the backpack in the cart after a reload', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.addProduct(backpack.slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();

    // The cart belongs to this signed-in session. A reload must not clear it.
    await loggedInPage.reload();

    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();

    await inventoryPage.openCart();
    await expect(loggedInPage).toHaveURL(/\/cart\.html/);
    await expect(cartPage.item(backpack.name)).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
