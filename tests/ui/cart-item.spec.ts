import { backpack, bikeLight } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart line', { tag: ['@ui', '@regression'] }, () => {
  test('opens a cart line and returns to the product list', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    productPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('add the backpack and the bike light', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.addProduct(bikeLight.slug);

      await expect(inventoryPage.cartBadge).toHaveText('2');
    });

    await test.step('the bike light line opens that product', async () => {
      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);

      await cartPage.openItem(bikeLight.name);

      await expect(loggedInPage).toHaveURL(
        new RegExp(`/inventory-item\\.html\\?id=${bikeLight.id}`),
      );
      await expect(productPage.backButton).toBeVisible();
      await expect(productPage.name).toHaveText(bikeLight.name);
      await expect(productPage.price).toHaveText(bikeLight.priceLabel);
    });

    await test.step('back to products returns to the list and keeps the cart', async () => {
      // The back control always goes to the inventory. It does not return to the cart.
      await productPage.backToProducts();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
    });
  });
});
