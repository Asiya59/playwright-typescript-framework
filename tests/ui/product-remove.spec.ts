import { backpack, bikeLight } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('product page remove', { tag: ['@ui', '@regression'] }, () => {
  test('removes the backpack on its page and leaves the bike light', async ({
    loggedInPage,
    inventoryPage,
    productPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('add the backpack and the bike light', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.addProduct(bikeLight.slug);

      await expect(inventoryPage.cartBadge).toHaveText('2');
    });

    await test.step('remove the backpack on its own page', async () => {
      // This Remove button is data-test="remove". The list and the cart put the slug in the id.
      await inventoryPage.openProduct(backpack.name);

      await expect(loggedInPage).toHaveURL(
        new RegExp(`/inventory-item\\.html\\?id=${backpack.id}`),
      );
      await expect(productPage.name).toHaveText(backpack.name);
      await expect(productPage.removeButton()).toBeVisible();

      await productPage.removeButton().click();

      await expect(productPage.addButton).toBeVisible();
      await expect(productPage.removeButton()).toHaveCount(0);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });

    await test.step('the list and the cart keep only the bike light', async () => {
      await productPage.backToProducts();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(inventoryPage.removeButton(backpack.slug)).toHaveCount(0);
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
    });
  });
});
