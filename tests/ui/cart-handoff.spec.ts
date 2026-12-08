import { backpack, bikeLight } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('cart handoff', { tag: ['@ui', '@regression'] }, () => {
  test('keeps the cart when a different shopper logs in', async ({
    loggedInPage,
    loginPage,
    inventoryPage,
    cartPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await test.step('standard_user adds two products', async () => {
      await inventoryPage.addProduct(backpack.slug);
      await inventoryPage.addProduct(bikeLight.slug);

      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();
    });

    await test.step('logout returns to the login form', async () => {
      await inventoryPage.logout();

      await expect(loginPage.loginButton).toBeVisible();
      await expect(loggedInPage).not.toHaveURL(/inventory/);
    });

    await test.step('visual_user sees the same cart', async () => {
      // Logout drops the session cookie. It does not clear the cart in this browser.
      // Reset App State is the action that empties it. A second account inherits the items.
      await loginPage.login(users.visual);

      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.cartBadge).toHaveText('2');
      await expect(inventoryPage.removeButton(backpack.slug)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight.slug)).toBeVisible();

      await inventoryPage.openCart();

      await expect(loggedInPage).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
      await expect(inventoryPage.cartBadge).toHaveText('2');
    });
  });
});
