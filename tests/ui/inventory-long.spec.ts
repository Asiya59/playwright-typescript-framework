import {
  fleeceJacketSmall,
  longCatalogNamesAtoZ,
  longCatalogPricesLowToHigh,
} from '../../src/data/longCatalog';
import { expect, test } from '../../src/fixtures/test';

test.describe('long inventory', { tag: ['@ui', '@regression'] }, () => {
  test('sorts the sized catalog and leaves an unknown size unnamed in the cart', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await loggedInPage.goto('/inventory-long.html');

    await expect(loggedInPage).toHaveURL(/\/inventory-long\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await test.step('the sized list starts in name order, with two large red shirts', async () => {
      await expect
        .poll(async () => inventoryPage.productNames())
        .toEqual([...longCatalogNamesAtoZ]);
    });

    await test.step('price low to high puts the onesie first and the fleece jackets last', async () => {
      await inventoryPage.sortBy('lohi');

      await expect
        .poll(async () => inventoryPage.productPrices())
        .toEqual([...longCatalogPricesLowToHigh]);
    });

    await test.step('the small fleece counts in the badge and has no cart line', async () => {
      // Id 6 is past the six products the cart can name. Id 5 would show the unsized fleece.
      await inventoryPage.addProduct(fleeceJacketSmall.slug);

      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(inventoryPage.removeButton(fleeceJacketSmall.slug)).toBeVisible();
      await expect(inventoryPage.removeButton('sauce-labs-fleece-jacket-(xs)')).toHaveCount(0);

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(cartPage.unknownItems).toHaveCount(1);
      await expect(cartPage.itemNames).toHaveCount(0);
      await expect(cartPage.prices).toHaveCount(0);
      await expect(cartPage.quantities).toHaveCount(0);
    });
  });
});
