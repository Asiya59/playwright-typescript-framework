import { backpack, namesAtoZ } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('visual user', { tag: ['@ui', '@regression'] }, () => {
  test('breaks only the backpack photo on the product list', async ({
    page,
    loginPage,
    inventoryPage,
    productPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.visual);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    // The menu icon carries the marker. The button on top of it does not.
    await expect(inventoryPage.menuIcon).toHaveClass(/visual_failure/);

    // Names and alt text stay correct. problem_user breaks every photo.
    // visual_user breaks the backpack on this list only.
    await expect.poll(async () => inventoryPage.productImageAlts()).toEqual([...namesAtoZ]);

    const srcs = await inventoryPage.productImageSrcs();
    expect(srcs).toHaveLength(namesAtoZ.length);
    expect(srcs.filter((src) => src.includes('sl-404'))).toEqual([srcs[0]]);
    expect(srcs[0]).toContain('sl-404');

    await inventoryPage.openProduct(backpack.name);

    // The item URL updates before the list unmounts. The back button exists only
    // on the item page, so the name below is the one name on that page.
    await expect(productPage.backButton).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${backpack.id}`));
    await expect(productPage.name).toHaveText(backpack.name);
    await expect(productPage.description).toHaveText(backpack.description);
    await expect(productPage.price).toHaveText(backpack.priceLabel);
    // The item page still serves the real backpack photo.
    await expect(productPage.image).not.toHaveAttribute('src', /sl-404/);
    await expect(productPage.image).toHaveAttribute('src', /sauce-backpack/);
  });
});
