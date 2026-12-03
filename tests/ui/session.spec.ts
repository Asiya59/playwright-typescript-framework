import { expect, test } from '../../src/fixtures/test';

test.describe('session', { tag: ['@ui', '@regression'] }, () => {
  test('sends a signed-out shopper back to the login form', async ({ page, loginPage }) => {
    // A fresh browser has no session. The shop names the page that was blocked.
    await test.step('the inventory page', async () => {
      await page.goto('/inventory.html');

      await expect(page).not.toHaveURL(/inventory\.html/);
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.error).toHaveText(
        "Epic sadface: You can only access '/inventory.html' when you are logged in.",
      );
    });

    await test.step('the cart page', async () => {
      await page.goto('/cart.html');

      await expect(page).not.toHaveURL(/cart\.html/);
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.error).toHaveText(
        "Epic sadface: You can only access '/cart.html' when you are logged in.",
      );
    });
  });
});
