import { namesAtoZ } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('error user', { tag: ['@ui', '@regression'] }, () => {
  test('reports a failure and does not reorder the products', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.errorUser);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect.poll(async () => inventoryPage.productNames()).toEqual([...namesAtoZ]);

    let message = '';
    page.once('dialog', async (dialog) => {
      message = dialog.message();
      await dialog.accept();
    });

    // error_user alerts and returns before the new order is applied.
    await inventoryPage.sortBy('lohi');

    expect(message).toBe('Sorting is broken! This error has been reported to Backtrace.');
    await expect(inventoryPage.sortSelect).toHaveValue('az');
    await expect.poll(async () => inventoryPage.productNames()).toEqual([...namesAtoZ]);
  });
});
