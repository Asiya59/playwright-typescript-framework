import { buildCustomer } from '../../src/data/customerBuilder';
import { backpack } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('checkout', { tag: ['@ui', '@regression'] }, () => {
  test(
    'completes a checkout',
    { tag: '@smoke' },
    async ({ loggedInPage, inventoryPage, cartPage, checkoutPage }) => {
      await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
      const customer = buildCustomer();

      await test.step('add a backpack and open checkout', async () => {
        await inventoryPage.addProduct(backpack.slug);
        await inventoryPage.openCart();
        await cartPage.checkout();
      });

      await test.step('enter a new customer and review the order', async () => {
        await checkoutPage.fillCustomer(customer);
        await checkoutPage.continue();
        await expect(checkoutPage.item(backpack.name)).toBeVisible();
        await expect(checkoutPage.itemTotal).toHaveText(`Item total: ${backpack.priceLabel}`);
      });

      await test.step('finish and see the confirmation', async () => {
        await checkoutPage.finish();
        await expect(loggedInPage).toHaveURL(/\/checkout-complete\.html/);
        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      });
    },
  );

  test('shows which checkout field is missing', async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    // The site checks the fields in order: first name, then last name, then postal code.
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText('Error: First Name is required');

    await checkoutPage.firstNameInput.fill('Amy');
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText('Error: Last Name is required');

    await checkoutPage.lastNameInput.fill('Asiya');
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText('Error: Postal Code is required');
  });
});
