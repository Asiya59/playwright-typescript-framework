import { namesAtoZ, pricesLowToHigh } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// The inventory render blocks the main thread for 5 seconds before it paints.
// These assertions wait for that paint. They are not a fixed sleep.
const slowCatalog = { timeout: 20_000 };

test.describe('performance glitch sort', { tag: ['@ui', '@regression'] }, () => {
  test('sorts by price from low to high after the slow login', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.glitch);

    await expect(page).toHaveURL(/\/inventory\.html/, slowCatalog);
    await expect(inventoryPage.title).toHaveText('Products', slowCatalog);
    await expect
      .poll(async () => inventoryPage.productNames(), slowCatalog)
      .toEqual([...namesAtoZ]);

    await inventoryPage.sortBy('lohi');

    await expect(inventoryPage.sortSelect).toHaveValue('lohi', slowCatalog);
    await expect
      .poll(async () => inventoryPage.productPrices(), slowCatalog)
      .toEqual([...pricesLowToHigh]);
  });
});
