import type { Locator, Page } from '@playwright/test';

/**
 * The dynamic catalog carousel at /dynamic-catalog-slider.html.
 * One dot shows one product. The inventory menu opens this screen.
 */
export class CatalogSliderPage {
  readonly name: Locator;
  readonly price: Locator;
  /** The slide-out menu. aria-hidden is "true" once it has closed. */
  readonly menu: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('dynamic-catalog-slider-item-name');
    this.price = page.getByTestId('dynamic-catalog-slider-item-price');
    this.menu = page.locator('.bm-menu-wrap');
  }

  dot(index: number): Locator {
    return this.page.getByTestId(`dynamic-catalog-slider-dot-${index}`);
  }

  /**
   * Opens the slider from the inventory menu, then closes that menu.
   * Escape is the stable close. The Close button is still moving when the
   * new page attaches, so a click on it does not settle.
   */
  async open(): Promise<void> {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('dynamic-catalog-sidebar-link').click();
    await this.page.getByTestId('dynamic-catalog-slider-link').click();
    await this.page.keyboard.press('Escape');
  }
}
