import { backpack, fleeceJacket, missingItem } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('problem user item', { tag: ['@ui', '@regression'] }, () => {
  test('opens the next product, and the fleece opens a missing item', async ({
    page,
    loginPage,
    inventoryPage,
    productPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.problem);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await test.step('the backpack link opens the fleece', async () => {
      await inventoryPage.openProduct(backpack.name);

      // The item URL updates before the list unmounts. The back button exists only
      // on the item page, so the name below is the one name on that page.
      await expect(productPage.backButton).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${fleeceJacket.id}`));
      await expect(productPage.name).toHaveText(fleeceJacket.name);
      await expect(productPage.description).toHaveText(fleeceJacket.description);
      await expect(productPage.price).toHaveText(fleeceJacket.priceLabel);
      await expect(productPage.image).toHaveAttribute('alt', fleeceJacket.name);
      // The list photos are broken. A real item page still shows that item's photo.
      await expect(productPage.image).toHaveAttribute('src', /sauce-pullover/);
      await expect(productPage.image).not.toHaveAttribute('src', /sl-404/);
    });

    await test.step('the fleece link opens an item that does not exist', async () => {
      await productPage.backToProducts();

      await expect(page).toHaveURL(/\/inventory\.html/);
      await inventoryPage.openProduct(fleeceJacket.name);

      await expect(productPage.backButton).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${missingItem.id}`));
      await expect(productPage.name).toHaveText(missingItem.name);
      await expect(productPage.description).toHaveText(missingItem.description);
      await expect(productPage.price).toHaveText(missingItem.priceLabel);
      await expect(productPage.image).toHaveAttribute('alt', missingItem.name);
      await expect(productPage.image).toHaveAttribute('src', /sl-404/);
    });
  });
});
