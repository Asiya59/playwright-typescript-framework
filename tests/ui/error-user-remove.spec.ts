import { backpack, bikeLight } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('error user remove', { tag: ['@ui', '@regression'] }, () => {
  test('leaves the product in the cart when remove fails on the list', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.errorUser);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.addProduct(bikeLight.slug);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await test.step('remove on the product list throws and changes nothing', async () => {
      // The sort bug is an alert. This one is an uncaught error, and the click still returns.
      const failure = page.waitForEvent('pageerror');
      await inventoryPage.removeButton(bikeLight.slug).click();

      expect((await failure).message).toBe('Failed to remove item from cart.');
      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();
    });

    await test.step('the cart still lists both products', async () => {
      await inventoryPage.openCart();

      await expect(page).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
    });

    await test.step('remove on the cart page does drop the backpack', async () => {
      await cartPage.remove(backpack.slug);

      await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });
  });
});
