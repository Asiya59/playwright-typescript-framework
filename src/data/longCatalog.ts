/**
 * The sized catalog at /inventory-long.html.
 * The main inventory has six products. This page adds shirt and fleece sizes.
 * Two red shirts are both size L, so that name is in the list twice.
 * Name order is localeCompare. Price order does not care which $15.99 shirt is first.
 *
 * The cart looks an id up in that six-product list, which stops at id 5.
 * The small fleece is id 6, so it does not become a named cart line.
 */
export const fleeceJacketSmall = {
  slug: 'sauce-labs-fleece-jacket-(s)',
  name: 'Sauce Labs Fleece Jacket (S)',
} as const;

export const longCatalogNamesAtoZ = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt (L)',
  'Sauce Labs Bolt T-Shirt (M)',
  'Sauce Labs Bolt T-Shirt (S)',
  'Sauce Labs Bolt T-Shirt (XL)',
  'Sauce Labs Bolt T-Shirt (XS)',
  'Sauce Labs Bolt T-Shirt (XXL)',
  'Sauce Labs Fleece Jacket (L)',
  'Sauce Labs Fleece Jacket (M)',
  'Sauce Labs Fleece Jacket (S)',
  'Sauce Labs Fleece Jacket (XL)',
  'Sauce Labs Fleece Jacket (XS)',
  'Sauce Labs Fleece Jacket (XXL)',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red) (L)',
  'Test.allTheThings() T-Shirt (Red) (L)',
  'Test.allTheThings() T-Shirt (Red) (M)',
  'Test.allTheThings() T-Shirt (Red) (S)',
  'Test.allTheThings() T-Shirt (Red) (XL)',
  'Test.allTheThings() T-Shirt (Red) (XS)',
  'Test.allTheThings() T-Shirt (Red) (XXL)',
] as const;

/** Onesie, bike light, thirteen $15.99 shirts, backpack, then six fleece jackets. */
export const longCatalogPricesLowToHigh = [
  7.99, 9.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99, 15.99,
  15.99, 29.99, 49.99, 49.99, 49.99, 49.99, 49.99, 49.99,
] as const;
