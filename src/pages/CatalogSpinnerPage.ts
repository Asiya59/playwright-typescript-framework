import type { Locator, Page } from '@playwright/test';

/**
 * The dynamic catalog spinner at /dynamic-catalog-spinner.html.
 * The grid is hidden until a short loading state finishes.
 * The inventory menu opens this screen.
 */
export class CatalogSpinnerPage {
  /** Shown until the grid is ready. role=status, aria-label Loading. */
  readonly loading: Locator;
  /** The slide-out menu. aria-hidden is "true" once it has closed. */
  readonly menu: Locator;

  constructor(private readonly page: Page) {
    this.loading = page.getByTestId('dynamic-catalog-spinner');
    this.menu = page.locator('.bm-menu-wrap');
  }

  itemName(id: number): Locator {
    return this.page.getByTestId(`spinner-item-${id}-name`);
  }

  itemPrice(id: number): Locator {
    return this.page.getByTestId(`spinner-item-${id}-price`);
  }

  /**
   * Opens the spinner from the inventory menu, then closes that menu.
   * Escape is the stable close. The Close button is still moving when the
   * new page attaches, so a click on it does not settle.
   */
  async open(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('dynamic-catalog-sidebar-link').click();
    await this.page.getByTestId('dynamic-catalog-spinner-link').click();
    await this.page.keyboard.press('Escape');
  }
}
