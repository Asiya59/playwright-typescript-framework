import { catalogItems } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('catalog copy', { tag: ['@ui', '@regression'] }, () => {
  test('shows the name, description, and price on every product page', async ({
    loggedInPage,
    inventoryPage,
    productPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.cartBadge).toHaveCount(0);

    for (const item of catalogItems) {
      await test.step(item.name, async () => {
        await inventoryPage.openProduct(item.name);

        // The back button exists only on the item page, so the list has unmounted.
        await expect(productPage.backButton).toBeVisible();
        await expect(loggedInPage).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${item.id}`));
        await expect(productPage.name).toHaveText(item.name);
        await expect(productPage.description).toHaveText(item.description);
        await expect(productPage.price).toHaveText(item.priceLabel);
        await expect(productPage.image).toHaveAttribute('alt', item.name);
        await expect(productPage.image).toHaveAttribute('src', item.image);

        await productPage.backToProducts();

        await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
        await expect(inventoryPage.title).toHaveText('Products');
        await expect(inventoryPage.cartBadge).toHaveCount(0);
      });
    }
  });
});
