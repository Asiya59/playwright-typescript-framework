import {
  backpack,
  bikeLight,
  boltShirt,
  fleeceJacket,
  onesie,
  redShirt,
} from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('visual user sort', { tag: ['@ui', '@regression'] }, () => {
  test('leaves the broken photo in the first slot after a price sort', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.visual);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.sortBy('lohi');

    await expect(inventoryPage.sortSelect).toHaveValue('lohi');
    // The two $15.99 shirts can trade places. The other four positions cannot.
    // The broken file stays in slot one. It does not follow the backpack.
    await expect.poll(async () => (await inventoryPage.productNames())[0]).toBe(onesie.name);

    const names = await inventoryPage.productNames();
    const srcs = await inventoryPage.productImageSrcs();

    expect(names[0]).toBe(onesie.name);
    expect(names[1]).toBe(bikeLight.name);
    expect([names[2], names[3]].sort()).toEqual([boltShirt.name, redShirt.name].sort());
    expect(names[4]).toBe(backpack.name);
    expect(names[5]).toBe(fleeceJacket.name);

    expect(srcs).toHaveLength(6);
    expect(srcs[0]).toContain('sl-404');
    expect(srcs.filter((src) => src.includes('sl-404'))).toEqual([srcs[0]]);
    expect(srcs[4]).toContain('sauce-backpack');
    expect(srcs[4]).not.toContain('sl-404');
  });
});
