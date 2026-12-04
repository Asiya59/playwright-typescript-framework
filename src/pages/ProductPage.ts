import type { Locator, Page } from '@playwright/test';

/**
 * One product, opened from the inventory list.
 * Add and remove on this screen are data-test="add-to-cart" and data-test="remove".
 * The list page puts the product slug in those ids. This page does not.
 */
export class ProductPage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly backButton: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    // The list page uses inventory-item-<slug>-img. This page uses item-<slug>-img.
    this.image = page.locator('img[data-test^="item-"][data-test$="-img"]');
    this.backButton = page.getByTestId('back-to-products');
  }

  async addToCart(): Promise<void> {
    await this.page.getByTestId('add-to-cart').click();
  }

  /** The button that replaces Add to cart once the item is in the cart. */
  removeButton(): Locator {
    return this.page.getByTestId('remove');
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
