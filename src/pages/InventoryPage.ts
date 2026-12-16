import type { Locator, Page } from '@playwright/test';

export type SortOrder = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * The product list shown after a successful login.
 * Sort values match the <option value="..."> attributes on the demo site.
 */
export class InventoryPage {
  readonly title: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  /** The menu icon. visual_user adds the visual_failure class. The click goes to the button. */
  readonly menuIcon: Locator;
  private readonly names: Locator;
  private readonly prices: Locator;
  private readonly images: Locator;
  private readonly openMenuButton: Locator;
  private readonly allItemsLink: Locator;
  private readonly logoutLink: Locator;
  private readonly resetLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.names = page.getByTestId('inventory-item-name');
    this.prices = page.getByTestId('inventory-item-price');
    // Each product img has its own data-test, ending in "-img".
    this.images = page.locator('img[data-test^="inventory-item-"][data-test$="-img"]');
    // data-test="open-menu" is on the icon. The button on top of it receives the click.
    this.menuIcon = page.getByTestId('open-menu');
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetLink = page.getByTestId('reset-sidebar-link');
  }

  async sortBy(order: SortOrder): Promise<void> {
    await this.sortSelect.selectOption(order);
  }

  /** Names in the order currently shown on the page, top to bottom. */
  async productNames(): Promise<string[]> {
    return this.names.allTextContents();
  }

  /** Prices as numbers, in the order currently shown on the page. */
  async productPrices(): Promise<number[]> {
    const texts = await this.prices.allTextContents();
    return texts.map((text) => Number(text.replace(/[^0-9.]/g, '')));
  }

  /** Image src attributes, top to bottom. problem_user points every src at the broken asset. */
  async productImageSrcs(): Promise<string[]> {
    return this.images.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('src') ?? ''),
    );
  }

  /** Image alt text, top to bottom. The names stay correct even when the src is broken. */
  async productImageAlts(): Promise<string[]> {
    return this.images.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('alt') ?? ''),
    );
  }

  async addProduct(slug: string): Promise<void> {
    await this.page.getByTestId(`add-to-cart-${slug}`).click();
  }

  /** Opens the product page for one name in the list. */
  async openProduct(name: string): Promise<void> {
    await this.names.filter({ hasText: name }).click();
  }

  /** The button that replaces Add to cart after the item is in the cart. */
  removeButton(slug: string): Locator {
    return this.page.getByTestId(`remove-${slug}`);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  /**
   * Opens the menu, then clicks Logout.
   * click() waits until the link is visible and has stopped moving,
   * so the menu animation does not need a sleep.
   */
  async logout(): Promise<void> {
    await this.openMenuButton.click();
    await this.logoutLink.click();
  }

  /**
   * Opens the menu, then clicks All Items.
   * click() waits until the link is visible and has stopped moving,
   * so the menu animation does not need a sleep.
   * All Items returns to the product list from the cart or from checkout.
   */
  async openAllItems(): Promise<void> {
    await this.openMenuButton.click();
    await this.allItemsLink.click();
  }

  /**
   * Opens the menu, clicks Reset App State, then closes the menu.
   * Reset clears the saved cart. It does not change the sort the shopper picked.
   * Escape is the stable close. The Close button is still moving after the click.
   */
  async resetAppState(): Promise<void> {
    await this.openMenuButton.click();
    await this.resetLink.click();
    await this.page.keyboard.press('Escape');
  }
}
