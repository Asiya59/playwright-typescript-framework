import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart', { tag: ['@ui', '@regression'] }, () => {
  test(
    'adds a backpack to the cart',
    { tag: '@smoke' },
    async ({ loggedInPage, inventoryPage, cartPage }) => {
      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

      await inventoryPage.addProduct(backpack.slug);

      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.openCart();
      await expect(cartPage.item(backpack.name)).toBeVisible();
    },
  );

  test('removes a backpack from the cart', async ({ loggedInPage, inventoryPage, cartPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await expect(cartPage.item(backpack.name)).toBeVisible();

    await cartPage.remove(backpack.slug);

    await expect(cartPage.item(backpack.name)).toHaveCount(0);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
