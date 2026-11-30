import { namesAtoZ, namesZtoA, pricesHighToLow, pricesLowToHigh } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

test.describe('product sorting', { tag: ['@ui', '@regression'] }, () => {
  test('sorts products by name from A to Z', async ({ loggedInPage, inventoryPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    // The list starts in A-Z order. Switch away and back so this test uses the control.
    await inventoryPage.sortBy('za');
    await inventoryPage.sortBy('az');

    // poll retries until React has drawn the new order. There is no sleep.
    await expect.poll(async () => inventoryPage.productNames()).toEqual([...namesAtoZ]);
  });

  test('sorts products by name from Z to A', async ({ loggedInPage, inventoryPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await inventoryPage.sortBy('za');

    await expect.poll(async () => inventoryPage.productNames()).toEqual([...namesZtoA]);
  });

  test('sorts products by price from low to high', async ({ loggedInPage, inventoryPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await inventoryPage.sortBy('lohi');

    await expect.poll(async () => inventoryPage.productPrices()).toEqual([...pricesLowToHigh]);
  });

  test('sorts products by price from high to low', async ({ loggedInPage, inventoryPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);
    await inventoryPage.sortBy('hilo');

    await expect.poll(async () => inventoryPage.productPrices()).toEqual([...pricesHighToLow]);
  });
});
