import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('login error', { tag: ['@ui', '@regression'] }, () => {
  test('hides the login error when it is closed, then signs in', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login({ username: 'not_a_real_user', password: users.standard.password });

    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(loginPage.errorCloseButton).toBeVisible();

    await loginPage.errorCloseButton.click();

    // Closing the banner removes the message. The shopper is still on the login form.
    await expect(loginPage.error).toHaveCount(0);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory/);

    await loginPage.login(users.standard);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });
});
