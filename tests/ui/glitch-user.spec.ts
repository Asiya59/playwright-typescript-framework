import { backpack, namesAtoZ } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// The inventory render blocks the main thread for 5 seconds before it paints.
// These assertions wait for that paint. They are not a fixed sleep.
const slowCatalog = { timeout: 20_000 };

test.describe('performance glitch user', { tag: ['@ui', '@regression'] }, () => {
  test('shows the standard catalog after the slow login', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.glitch);

    await expect(page).toHaveURL(/\/inventory\.html/, slowCatalog);
    await expect(inventoryPage.title).toHaveText('Products', slowCatalog);
    await expect
      .poll(async () => inventoryPage.productNames(), slowCatalog)
      .toEqual([...namesAtoZ]);

    await inventoryPage.addProduct(backpack.slug);

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();

    await inventoryPage.openCart();

    await expect(page).toHaveURL(/\/cart\.html/);
    await expect(inventoryPage.title).toHaveText('Your Cart');
    await expect(cartPage.itemNames).toHaveText([backpack.name]);
  });
});
