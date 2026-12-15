import { formatMoney } from '../../src/data/orderSummary';
import { backpack, bikeLight } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

// Page order on the lazy-load catalog. It is the sized catalog, not A–Z.
// The first six are the first paint. The next six arrive after the sentinel.
const firstBatch = [
  { name: bikeLight.name, priceLabel: bikeLight.priceLabel },
  { name: 'Sauce Labs Bolt T-Shirt (XS)', priceLabel: formatMoney(15.99) },
  { name: 'Sauce Labs Onesie', priceLabel: formatMoney(7.99) },
  { name: 'Test.allTheThings() T-Shirt (Red) (XS)', priceLabel: formatMoney(15.99) },
  { name: backpack.name, priceLabel: backpack.priceLabel },
  { name: 'Sauce Labs Fleece Jacket (XS)', priceLabel: formatMoney(49.99) },
] as const;

const nextBatch = [
  { name: 'Sauce Labs Fleece Jacket (S)', priceLabel: formatMoney(49.99) },
  { name: 'Sauce Labs Fleece Jacket (M)', priceLabel: formatMoney(49.99) },
  { name: 'Sauce Labs Fleece Jacket (L)', priceLabel: formatMoney(49.99) },
  { name: 'Sauce Labs Fleece Jacket (XL)', priceLabel: formatMoney(49.99) },
  { name: 'Sauce Labs Fleece Jacket (XXL)', priceLabel: formatMoney(49.99) },
  { name: 'Test.allTheThings() T-Shirt (Red) (S)', priceLabel: formatMoney(15.99) },
] as const;

test.describe('catalog lazy load', { tag: ['@ui', '@regression'] }, () => {
  // Six cards fit in the default 720px height, so the sentinel is on screen and
  // the next page loads before an assertion can see the first paint. A shorter
  // viewport keeps that sentinel below the fold until the test scrolls to it.
  test.use({ viewport: { width: 1280, height: 480 } });

  test('loads the next products when the list is scrolled', async ({
    loggedInPage,
    inventoryPage,
    catalogLazyLoadPage,
  }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await catalogLazyLoadPage.open();

    await expect(loggedInPage).toHaveURL(/\/dynamic-catalog-lazy-load\.html/);
    await expect(inventoryPage.title).toHaveText('Dynamic Catalog - Lazy Load');
    await expect(catalogLazyLoadPage.menu).toHaveAttribute('aria-hidden', 'true');
    // The sentinel starts below the fold, so the first paint is six cards.
    await expect(catalogLazyLoadPage.cards).toHaveCount(6);

    for (const [index, item] of firstBatch.entries()) {
      await test.step(item.name, async () => {
        await catalogLazyLoadPage.card(index).scrollIntoViewIfNeeded();
        await expect(catalogLazyLoadPage.name(index)).toHaveText(item.name);
        await expect(catalogLazyLoadPage.price(index)).toHaveText(item.priceLabel);
      });
    }

    await test.step('the sentinel appends the next six products', async () => {
      await catalogLazyLoadPage.sentinel.scrollIntoViewIfNeeded();
      await expect(catalogLazyLoadPage.card(6)).toBeAttached();
      // New cards are inserted above the sentinel. Scroll anchoring would keep
      // it on screen and ask for another page. Back at the top, it stops.
      await loggedInPage.evaluate(() => window.scrollTo(0, 0));

      await expect.poll(async () => catalogLazyLoadPage.cards.count()).toBeGreaterThanOrEqual(12);

      for (const [offset, item] of nextBatch.entries()) {
        const index = firstBatch.length + offset;
        await catalogLazyLoadPage.card(index).scrollIntoViewIfNeeded();
        await expect(catalogLazyLoadPage.name(index)).toHaveText(item.name);
        await expect(catalogLazyLoadPage.price(index)).toHaveText(item.priceLabel);
      }
    });
  });
});
