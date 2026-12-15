import type { Locator, Page } from '@playwright/test';

/**
 * The dynamic catalog at /dynamic-catalog-lazy-load.html.
 * The first paint is six cards. The sentinel under the grid asks for six more
 * when it scrolls into view. A card shows "Loading…" until it is on screen.
 * The inventory menu opens this screen.
 */
export class CatalogLazyLoadPage {
  readonly sentinel: Locator;
  /** The slide-out menu. aria-hidden is "true" once it has closed. */
  readonly menu: Locator;
  /** One card per loaded product. Name, price, and placeholder are nested, not counted here. */
  readonly cards: Locator;

  constructor(private readonly page: Page) {
    this.sentinel = page.getByTestId('dynamic-catalog-lazy-load-sentinel');
    this.menu = page.locator('.bm-menu-wrap');
    this.cards = page
      .getByTestId('dynamic-catalog-lazy-load-container')
      .locator(':scope > [data-test^="lazy-load-item-"]');
  }

  card(index: number): Locator {
    return this.page.getByTestId(`lazy-load-item-${index}`);
  }

  name(index: number): Locator {
    return this.page.getByTestId(`lazy-load-item-${index}-name`);
  }

  price(index: number): Locator {
    return this.page.getByTestId(`lazy-load-item-${index}-price`);
  }

  /**
   * Opens the lazy-load catalog from the inventory menu, then closes that menu.
   * Escape is the stable close. The Close button is still moving when the
   * new page attaches, so a click on it does not settle.
   */
  async open(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('dynamic-catalog-sidebar-link').click();
    await this.page.getByTestId('dynamic-catalog-lazy-load-link').click();
    await this.page.keyboard.press('Escape');
  }
}
