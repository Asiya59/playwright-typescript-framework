import type { Locator, Page } from '@playwright/test';

/** The cart page. Item names use the same data-test id as the product list. */
export class CartPage {
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly itemNames: Locator;
  /** One cell per line. The id is item-quantity. The product list does not use it. */
  readonly quantities: Locator;
  readonly prices: Locator;
  /**
   * A cart id the six-product catalog does not have.
   * The row is empty: no name, no price, and no remove button.
   */
  readonly unknownItems: Locator;

  constructor(private readonly page: Page) {
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.quantities = page.getByTestId('item-quantity');
    this.prices = page.getByTestId('inventory-item-price');
    this.unknownItems = page.locator('.removed_cart_item');
  }

  item(name: string): Locator {
    return this.itemNames.filter({ hasText: name });
  }

  /**
   * Opens the product page for one line.
   * Back to products from that page returns to the inventory, not to the cart.
   */
  async openItem(name: string): Promise<void> {
    await this.item(name).click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async remove(slug: string): Promise<void> {
    await this.page.getByTestId(`remove-${slug}`).click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
