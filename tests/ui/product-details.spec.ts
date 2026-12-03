import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('product details', { tag: ['@ui', '@regression'] }, () => {
  test('opens the backpack and adds it from that page', async ({
    loggedInPage,
    inventoryPage,
    productPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.openProduct(backpack.name);

    // The back button exists only on the item page, so the list has unmounted.
    await expect(productPage.backButton).toBeVisible();
    await expect(loggedInPage).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${backpack.id}`));
    await expect(productPage.name).toHaveText(backpack.name);
    await expect(productPage.description).toHaveText(backpack.description);
    await expect(productPage.price).toHaveText(backpack.priceLabel);

    await productPage.addToCart();

    await expect(productPage.removeButton()).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await productPage.backToProducts();

    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();

    await inventoryPage.openCart();
    await expect(cartPage.item(backpack.name)).toBeVisible();
  });
});
