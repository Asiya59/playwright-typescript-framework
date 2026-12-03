import { namesAtoZ } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('problem user', { tag: ['@ui', '@regression'] }, () => {
  test('shows the broken image on every product', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.problem);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    // The alt text is still the real product name. The src is the glitch.
    await expect.poll(async () => inventoryPage.productImageAlts()).toEqual([...namesAtoZ]);

    const srcs = await inventoryPage.productImageSrcs();
    expect(srcs).toHaveLength(namesAtoZ.length);
    // One shared file, not six product photos. The hash in the filename can change.
    expect(new Set(srcs).size).toBe(1);
    expect(srcs[0]).toContain('sl-404');
  });
});
