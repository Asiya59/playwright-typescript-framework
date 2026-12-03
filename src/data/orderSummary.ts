/**
 * The SauceDemo checkout price rule.
 *
 * Tax is 8% of the item total, rounded to the nearest cent.
 * The store renders that with toFixed(2): 8% of $29.99 is $2.3992, shown as $2.40.
 * Counting in cents and rounding once matches those labels for every catalog price.
 * Shipping is free, so it is not added. The order total is the item total plus tax.
 */

const SALES_TAX_RATE = 0.08;

export type OrderSummary = {
  itemTotal: string;
  tax: string;
  total: string;
};

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

function formatCents(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  return `$${dollars}.${remainder}`;
}

/** The price text SauceDemo shows, such as "$29.99". */
export function formatMoney(amount: number): string {
  return formatCents(toCents(amount));
}

/** The three labels on the checkout overview, for the products in the cart. */
export function orderSummary(products: readonly { price: number }[]): OrderSummary {
  const itemCents = products.reduce((sum, product) => sum + toCents(product.price), 0);
  const taxCents = Math.round(itemCents * SALES_TAX_RATE);
  const totalCents = itemCents + taxCents;

  return {
    itemTotal: `Item total: ${formatCents(itemCents)}`,
    tax: `Tax: ${formatCents(taxCents)}`,
    total: `Total: ${formatCents(totalCents)}`,
  };
}
