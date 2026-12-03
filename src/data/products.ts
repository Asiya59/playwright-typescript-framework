import { formatMoney } from './orderSummary';

/**
 * Catalog facts for SauceDemo.
 * `slug` is the id the site puts on the Add to cart button:
 * data-test="add-to-cart-sauce-labs-backpack".
 * `price` is the number the order-total rule uses. `priceLabel` is the text on the shelf.
 *
 * Two shirts both cost $15.99, so a price sort can list them either way.
 * Price tests compare the numbers. Name tests compare the full list.
 */
export const backpack = {
  slug: 'sauce-labs-backpack',
  // The item page is /inventory-item.html?id=4.
  id: 4,
  name: 'Sauce Labs Backpack',
  price: 29.99,
  priceLabel: formatMoney(29.99),
  description:
    'carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.',
} as const;

export const bikeLight = {
  slug: 'sauce-labs-bike-light',
  name: 'Sauce Labs Bike Light',
  price: 9.99,
  priceLabel: formatMoney(9.99),
} as const;

export const fleeceJacket = {
  slug: 'sauce-labs-fleece-jacket',
  name: 'Sauce Labs Fleece Jacket',
  price: 49.99,
  priceLabel: formatMoney(49.99),
} as const;

export const namesAtoZ = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
] as const;

export const namesZtoA = [...namesAtoZ].reverse();

export const pricesLowToHigh = [7.99, 9.99, 15.99, 15.99, 29.99, 49.99] as const;

export const pricesHighToLow = [49.99, 29.99, 15.99, 15.99, 9.99, 7.99] as const;

export const boltShirt = {
  slug: 'sauce-labs-bolt-t-shirt',
  name: 'Sauce Labs Bolt T-Shirt',
} as const;

export const onesie = {
  slug: 'sauce-labs-onesie',
  name: 'Sauce Labs Onesie',
} as const;
