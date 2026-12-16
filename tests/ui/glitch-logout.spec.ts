import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// The inventory render blocks the main thread for 5 seconds before it paints.
// These assertions wait for that paint. They are not a fixed sleep.
const slowCatalog = { timeout: 20_000 };

test.describe('performance glitch logout', { tag: ['@ui', '@regression'] }, () => {
  test('logs out after the slow login and blocks the products page', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.glitch);

    await expect(page).toHaveURL(/\/inventory\.html/, slowCatalog);
    await expect(inventoryPage.title).toHaveText('Products', slowCatalog);

    await inventoryPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory/);

    await page.goto('/inventory.html');

    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.error).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });
});
