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
  /** Add to cart on this page. The list page puts the product slug in the id. */
  readonly addButton: Locator;

  constructor(private readonly page: Page) {
    // The same data-test ids exist on the product list. Scope to the details
    // panel so a list that is still in the DOM cannot make these strict.
    const details = page.locator('.inventory_details');
    this.name = details.getByTestId('inventory-item-name');
    this.description = details.getByTestId('inventory-item-desc');
    this.price = details.getByTestId('inventory-item-price');
    // The list page uses inventory-item-<slug>-img. This page uses item-<slug>-img.
    this.image = page.locator('img[data-test^="item-"][data-test$="-img"]');
    this.backButton = page.getByTestId('back-to-products');
    this.addButton = page.getByTestId('add-to-cart');
  }

  async addToCart(): Promise<void> {
    await this.addButton.click();
  }

  /** The button that replaces Add to cart once the item is in the cart. */
  removeButton(): Locator {
    return this.page.getByTestId('remove');
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
