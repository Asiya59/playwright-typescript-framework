import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

const mismatch = 'Epic sadface: Username and password do not match any user in this service';

test.describe('login case', { tag: ['@ui', '@regression'] }, () => {
  test('rejects a username or password that differs only by case', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();

    await test.step('the username is case-sensitive', async () => {
      await loginPage.login({
        username: users.standard.username.toUpperCase(),
        password: users.standard.password,
      });

      await expect(loginPage.error).toHaveText(mismatch);
      await expect(page).not.toHaveURL(/inventory/);
    });

    await test.step('the password is case-sensitive', async () => {
      await loginPage.login({
        username: users.standard.username,
        password: users.standard.password.toUpperCase(),
      });

      await expect(loginPage.error).toHaveText(mismatch);
      await expect(page).not.toHaveURL(/inventory/);
    });

    await test.step('the exact username and password still sign in', async () => {
      await loginPage.login(users.standard);

      await expect(page).toHaveURL(/\/inventory\.html/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(loginPage.error).toHaveCount(0);
    });
  });
});
