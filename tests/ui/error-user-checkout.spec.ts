import { backpack } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('error user checkout', { tag: ['@ui', '@regression'] }, () => {
  test('stays on the overview when finish cannot clear the cart', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.errorUser);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.addProduct(backpack.slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(page).toHaveURL(/\/checkout-step-one\.html/);

    await checkoutPage.firstNameInput.fill('Amy');
    await checkoutPage.postalCodeInput.fill('94105');

    await test.step('a last-name keystroke throws, and checkout still continues', async () => {
      // The handler reads a property that is not on the event.
      // error_user also skips the "last name is required" check, so Continue still advances.
      const typingError = page.waitForEvent('pageerror');
      await checkoutPage.lastNameInput.fill('Asiya');
      expect((await typingError).message).toMatch(/value/);

      await checkoutPage.continue();

      await expect(page).toHaveURL(/\/checkout-step-two\.html/);
      await expect(inventoryPage.title).toHaveText('Checkout: Overview');
      await expect(checkoutPage.item(backpack.name)).toBeVisible();
      await expect(checkoutPage.itemTotal).toHaveText(`Item total: ${backpack.priceLabel}`);
    });

    await test.step('finish throws and leaves the backpack in the cart', async () => {
      // Finish calls a method that does not exist, so the cart is not cleared.
      const finishError = page.waitForEvent('pageerror');
      await checkoutPage.finish();
      expect((await finishError).message).toContain('cesetRart');

      await expect(page).toHaveURL(/\/checkout-step-two\.html/);
      await expect(checkoutPage.completeHeader).toHaveCount(0);
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.openCart();

      await expect(page).toHaveURL(/\/cart\.html/);
      await expect(inventoryPage.title).toHaveText('Your Cart');
      await expect(cartPage.itemNames).toHaveText([backpack.name]);
    });
  });
});
