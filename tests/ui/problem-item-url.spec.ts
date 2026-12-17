import { backpack, fleeceJacket } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('problem user item url', { tag: ['@ui', '@regression'] }, () => {
  test('opens the product for the id in the address bar', async ({
    page,
    loginPage,
    inventoryPage,
    productPage,
    cartPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.problem);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await test.step('the backpack id is the backpack, and it can be added', async () => {
      await page.goto(`/inventory-item.html?id=${backpack.id}`);

      // The list link for this name opens the fleece. The id in the URL does not.
      await expect(productPage.backButton).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${backpack.id}`));
      await expect(productPage.name).toHaveText(backpack.name);
      await expect(productPage.description).toHaveText(backpack.description);
      await expect(productPage.price).toHaveText(backpack.priceLabel);
      await expect(productPage.image).toHaveAttribute('alt', backpack.name);
      await expect(productPage.image).toHaveAttribute('src', /sauce-backpack/);
      await expect(productPage.image).not.toHaveAttribute('src', /sl-404/);

      await productPage.addToCart();

      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(productPage.removeButton()).toBeVisible();
    });

    await test.step('the fleece id is the fleece, not the missing item', async () => {
      await page.goto(`/inventory-item.html?id=${fleeceJacket.id}`);

      await expect(productPage.backButton).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/inventory-item\\.html\\?id=${fleeceJacket.id}`));
      await expect(productPage.name).toHaveText(fleeceJacket.name);
      await expect(productPage.description).toHaveText(fleeceJacket.description);
      await expect(productPage.price).toHaveText(fleeceJacket.priceLabel);
      await expect(productPage.image).toHaveAttribute('alt', fleeceJacket.name);
      await expect(productPage.image).toHaveAttribute('src', /sauce-pullover/);
      await expect(productPage.image).not.toHaveAttribute('src', /sl-404/);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });

    await test.step('the cart contains the backpack', async () => {
      await inventoryPage.openCart();

      await expect(page).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([backpack.name]);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });
  });
});
