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
  // The hash on the end of the file name changes. This prefix does not.
  image: /sauce-backpack/,
} as const;

export const bikeLight = {
  slug: 'sauce-labs-bike-light',
  // The item page is /inventory-item.html?id=0.
  id: 0,
  name: 'Sauce Labs Bike Light',
  price: 9.99,
  priceLabel: formatMoney(9.99),
  description:
    "A red light isn't the desired state in testing but it sure helps when riding your bike at night. Water-resistant with 3 lighting modes, 1 AAA battery included.",
  image: /bike-light/,
} as const;

export const fleeceJacket = {
  slug: 'sauce-labs-fleece-jacket',
  // The item page is /inventory-item.html?id=5.
  id: 5,
  name: 'Sauce Labs Fleece Jacket',
  price: 49.99,
  priceLabel: formatMoney(49.99),
  description:
    "It's not every day that you come across a midweight quarter-zip fleece jacket capable of handling everything from a relaxing day outdoors to a busy day at the office.",
  image: /sauce-pullover/,
} as const;

/**
 * problem_user opens this id from the fleece. It is not one of the six products.
 * The price is the text on the page, including the square-root sign.
 */
export const missingItem = {
  id: 6,
  name: 'ITEM NOT FOUND',
  description:
    "We're sorry, but your call could not be completed as dialled. Please check your number, and try your call again. If you are in need of assistance, please dial 0 to be connected with an operator. This is a recording. 4 T 1.",
  priceLabel: '$√-1',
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
  // The item page is /inventory-item.html?id=1.
  id: 1,
  name: 'Sauce Labs Bolt T-Shirt',
  price: 15.99,
  priceLabel: formatMoney(15.99),
  description:
    'Get your testing superhero on with the Sauce Labs bolt T-shirt. From American Apparel, 100% ringspun combed cotton, heather gray with red bolt.',
  image: /bolt-shirt/,
} as const;

/** The other $15.99 shirt. A price sort can list it beside the bolt shirt either way. */
export const redShirt = {
  slug: 'test.allthethings()-t-shirt-(red)',
  // The item page is /inventory-item.html?id=3.
  id: 3,
  name: 'Test.allTheThings() T-Shirt (Red)',
  price: 15.99,
  priceLabel: formatMoney(15.99),
  description:
    'This classic Sauce Labs t-shirt is perfect to wear when cozying up to your keyboard to automate a few tests. Super-soft and comfy ringspun combed cotton.',
  image: /red-tatt/,
} as const;

export const onesie = {
  slug: 'sauce-labs-onesie',
  // The item page is /inventory-item.html?id=2.
  id: 2,
  name: 'Sauce Labs Onesie',
  price: 7.99,
  priceLabel: formatMoney(7.99),
  description:
    "Rib snap infant onesie for the junior automation engineer in development. Reinforced 3-snap bottom closure, two-needle hemmed sleeved and bottom won't unravel.",
  image: /red-onesie/,
} as const;

/**
 * The six standard products, in the default A-to-Z shelf order.
 * Each item page shows this name, description, price, and photo.
 * Adding the backpack from its page is a separate case.
 */
export const catalogItems = [
  backpack,
  bikeLight,
  boltShirt,
  fleeceJacket,
  onesie,
  redShirt,
] as const;
