import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('login', { tag: ['@ui', '@regression'] }, () => {
  test(
    'logs in with the standard user',
    { tag: '@smoke' },
    async ({ page, loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(users.standard);

      await expect(page).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
    },
  );

  test('shows an error for the locked out user', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut);

    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  });

  test('shows an error for a bad username and password', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login({ username: 'not_a_real_user', password: 'secret_sauce' });

    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
  });

  test('shows an error when the username or password is empty', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.loginButton.click();
    await expect(loginPage.error).toHaveText('Epic sadface: Username is required');

    await loginPage.usernameInput.fill(users.standard.username);
    await loginPage.loginButton.click();
    await expect(loginPage.error).toHaveText('Epic sadface: Password is required');
  });

  test('logs out from the menu', async ({ loggedInPage, inventoryPage, loginPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(loggedInPage).not.toHaveURL(/inventory/);
  });
});
