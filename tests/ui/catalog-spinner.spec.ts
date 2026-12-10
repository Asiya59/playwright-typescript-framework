import { formatMoney } from '../../src/data/orderSummary';
import { backpack, bikeLight, boltShirt, fleeceJacket, onesie } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

// Grid order on the spinner catalog. It matches the slider, not A–Z and not price.
const grid = [
  { id: 0, name: bikeLight.name, priceLabel: bikeLight.priceLabel },
  { id: 1, name: boltShirt.name, priceLabel: formatMoney(15.99) },
  { id: 2, name: onesie.name, priceLabel: formatMoney(7.99) },
  { id: 3, name: 'Test.allTheThings() T-Shirt (Red)', priceLabel: formatMoney(15.99) },
  { id: 4, name: backpack.name, priceLabel: backpack.priceLabel },
  { id: 5, name: fleeceJacket.name, priceLabel: fleeceJacket.priceLabel },
] as const;

test.describe('catalog spinner', { tag: ['@ui', '@regression'] }, () => {
  test('shows the six products after the loading spinner', async ({
    loggedInPage,
    inventoryPage,
    catalogSpinnerPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await catalogSpinnerPage.open();

    await expect(loggedInPage).toHaveURL(/\/dynamic-catalog-spinner\.html/);
    await expect(inventoryPage.title).toHaveText('Dynamic Catalog - Spinner');
    await expect(catalogSpinnerPage.menu).toHaveAttribute('aria-hidden', 'true');
    // The spinner is the first paint. It hides itself after at most a few seconds.
    // The product assertions below wait for that. They are not a fixed sleep.
    await expect(catalogSpinnerPage.loading).toBeVisible();
    await expect(catalogSpinnerPage.loading).toHaveAttribute('aria-label', 'Loading');

    for (const item of grid) {
      await test.step(item.name, async () => {
        await expect(catalogSpinnerPage.itemName(item.id)).toHaveText(item.name);
        await expect(catalogSpinnerPage.itemPrice(item.id)).toHaveText(item.priceLabel);
      });
    }

    await expect(catalogSpinnerPage.loading).toHaveCount(0);
  });
});
