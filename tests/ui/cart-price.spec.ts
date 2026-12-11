import { backpack, boltShirt, redShirt } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart price', { tag: ['@ui', '@regression'] }, () => {
  test('shows a quantity of one and the shelf price on each line', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.addProduct(boltShirt.slug);
    await inventoryPage.addProduct(redShirt.slug);

    await expect(inventoryPage.cartBadge).toHaveText('3');

    await inventoryPage.openCart();

    await expect(loggedInPage).toHaveURL(/\/cart\.html/);
    await expect(inventoryPage.title).toHaveText('Your Cart');
    // The two shirts both cost $15.99. They stay two lines, each with quantity 1.
    await expect(cartPage.itemNames).toHaveText([backpack.name, boltShirt.name, redShirt.name]);
    await expect(cartPage.quantities).toHaveText(['1', '1', '1']);
    await expect(cartPage.prices).toHaveText([
      backpack.priceLabel,
      boltShirt.priceLabel,
      redShirt.priceLabel,
    ]);
  });
});
