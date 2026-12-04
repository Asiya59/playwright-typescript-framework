import { formatMoney } from '../../src/data/orderSummary';
import { backpack, bikeLight, boltShirt, fleeceJacket, onesie } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/test';

// Dot order on the dynamic catalog carousel. It is not A–Z and it is not by price.
const slides = [
  { name: bikeLight.name, priceLabel: bikeLight.priceLabel },
  { name: boltShirt.name, priceLabel: formatMoney(15.99) },
  { name: onesie.name, priceLabel: formatMoney(7.99) },
  { name: 'Test.allTheThings() T-Shirt (Red)', priceLabel: formatMoney(15.99) },
  { name: backpack.name, priceLabel: backpack.priceLabel },
  { name: fleeceJacket.name, priceLabel: fleeceJacket.priceLabel },
] as const;

test.describe('catalog slider', { tag: ['@ui', '@regression'] }, () => {
  test('shows one product per dot', async ({ loggedInPage, catalogSliderPage }) => {
    await expect(loggedInPage).toHaveURL(/\/inventory\.html/);

    await catalogSliderPage.open();

    await expect(loggedInPage).toHaveURL(/\/dynamic-catalog-slider\.html/);
    await expect(catalogSliderPage.menu).toHaveAttribute('aria-hidden', 'true');

    for (const [index, slide] of slides.entries()) {
      await test.step(slide.name, async () => {
        await catalogSliderPage.dot(index).click();

        await expect(catalogSliderPage.dot(index)).toHaveClass(/active/);
        await expect(catalogSliderPage.name).toHaveText(slide.name);
        await expect(catalogSliderPage.price).toHaveText(slide.priceLabel);
      });
    }
  });
});
