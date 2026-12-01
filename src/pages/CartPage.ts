import type { Locator, Page } from '@playwright/test';

/** The cart page. Item names use the same data-test id as the product list. */
export class CartPage {
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly itemNames: Locator;

  constructor(private readonly page: Page) {
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.itemNames = page.getByTestId('inventory-item-name');
  }

  item(name: string): Locator {
    return this.itemNames.filter({ hasText: name });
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
