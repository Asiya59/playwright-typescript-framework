import { backpack, bikeLight } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('reset app state', { tag: ['@ui', '@regression'] }, () => {
  test('clears the cart when app state is reset', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('add two products', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.addProduct(bikeLight.slug);

      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();
    });

    await test.step('reset clears the badge', async () => {
      await inventoryPage.resetAppState();

      await expect(inventoryPage.cartBadge).toHaveCount(0);
    });

    await test.step('the cart page lists nothing', async () => {
      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveCount(0);
      await expect(inventoryPage.cartBadge).toHaveCount(0);
    });

    await test.step('the inventory buttons match the empty cart', async () => {
      await cartPage.continueShopping();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveCount(0);
      await expect(inventoryPage.removeButton(backpack.slug)).toHaveCount(0);
      await expect(inventoryPage.removeButton(bikeLight.slug)).toHaveCount(0);
    });
  });
});
