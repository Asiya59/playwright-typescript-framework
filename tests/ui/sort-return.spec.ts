import { fleeceJacket, namesAtoZ, pricesHighToLow } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('sort return', { tag: ['@ui', '@regression'] }, () => {
  test('restores name order after a price sort and a product page', async ({
    loggedInPage,
    inventoryPage,
    productPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('sort by price from high to low', async () => {
      await inventoryPage.sortBy('hilo');

      await expect(inventoryPage.sortSelect).toHaveValue('hilo');
      await expect.poll(async () => inventoryPage.productPrices()).toEqual([...pricesHighToLow]);
    });

    await test.step('open the fleece, which is first at that price', async () => {
      await inventoryPage.openProduct(fleeceJacket.name);

      // The back button exists only on the item page, so the list has unmounted.
      await expect(productPage.backButton).toBeVisible();
      await expect(loggedInPage).toHaveURL(/\/inventory-item\.html\?id=/);
      await expect(productPage.name).toHaveText(fleeceJacket.name);
      await expect(productPage.price).toHaveText(fleeceJacket.priceLabel);
    });

    await test.step('back to products drops the price sort', async () => {
      await productPage.backToProducts();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.sortSelect).toHaveValue('az');
      await expect.poll(async () => inventoryPage.productNames()).toEqual([...namesAtoZ]);
    });
  });
});
