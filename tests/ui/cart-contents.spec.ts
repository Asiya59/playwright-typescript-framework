import { backpack, boltShirt, onesie } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart contents', { tag: ['@ui', '@regression'] }, () => {
  test('keeps the other items when one product is removed', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('add three products', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.addProduct(boltShirt.slug);
      await inventoryPage.addProduct(onesie.slug);

      await expect(inventoryPage.cartBadge).toHaveText('3');
    });

    await test.step('the cart lists those three, in the order they were added', async () => {
      await inventoryPage.openCart();

      await expect(cartPage.itemNames).toHaveText([backpack.name, boltShirt.name, onesie.name]);
    });

    await test.step('continue shopping leaves all three in the cart', async () => {
      await cartPage.continueShopping();

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.cartBadge).toHaveText('3');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(boltShirt.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(onesie.slug)).toBeVisible();
    });

    await test.step('removing the shirt leaves the backpack and the onesie', async () => {
      await inventoryPage.removeButton(boltShirt.slug).click();

      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(boltShirt.slug)).toHaveCount(0);

      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText([backpack.name, onesie.name]);
    });
  });
});
