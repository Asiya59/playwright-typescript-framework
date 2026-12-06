import { backpack } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// Typed one character at a time. The field does not keep the string.
// Each key is copied into the first name, so only the last character remains there.
const typedLastName = 'Zoe';
const lastCharacter = 'e';

test.describe('problem user checkout', { tag: ['@ui', '@regression'] }, () => {
  test('writes the last name into the first name and blocks checkout', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(users.problem);

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.addProduct(backpack.slug);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await expect(page).toHaveURL(/\/checkout-step-one\.html/);

    await checkoutPage.firstNameInput.fill('Amy');
    await checkoutPage.postalCodeInput.fill('12345');
    await expect(checkoutPage.firstNameInput).toHaveValue('Amy');
    await expect(checkoutPage.postalCodeInput).toHaveValue('12345');

    await checkoutPage.lastNameInput.pressSequentially(typedLastName);

    await expect(checkoutPage.lastNameInput).toHaveValue('');
    await expect(checkoutPage.firstNameInput).toHaveValue(lastCharacter);
    await expect(checkoutPage.postalCodeInput).toHaveValue('12345');

    await checkoutPage.continue();

    await expect(page).toHaveURL(/\/checkout-step-one\.html/);
    await expect(checkoutPage.error).toHaveText('Error: Last Name is required');
    await expect(checkoutPage.itemTotal).toHaveCount(0);
  });
});
