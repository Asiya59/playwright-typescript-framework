import type { Locator, Page } from '@playwright/test';
import type { Customer } from '../data/customerBuilder';

/**
 * Checkout is three screens in a row: customer info, overview, and confirmation.
 * One class covers the flow because the tests walk through it as one user journey.
 */
export class CheckoutPage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;
  /** The button on the error banner. Clicking it removes the message. */
  readonly errorCloseButton: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly orderTotal: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;
  readonly itemNames: Locator;

  constructor(private readonly page: Page) {
    // These three ids are camelCase on the live site (firstName, not first-name).
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
    this.error = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
    this.paymentInfo = page.getByTestId('payment-info-value');
    this.shippingInfo = page.getByTestId('shipping-info-value');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.orderTotal = page.getByTestId('total-label');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    // Same id as the product page's back button. On the confirmation screen it says Back Home.
    this.backHomeButton = page.getByTestId('back-to-products');
    this.itemNames = page.getByTestId('inventory-item-name');
  }

  /** The catalog price shown on a line in the overview. */
  linePrice(label: string): Locator {
    return this.page.getByTestId('inventory-item-price').filter({ hasText: label });
  }

  item(name: string): Locator {
    return this.itemNames.filter({ hasText: name });
  }

  async fillCustomer(customer: Customer): Promise<void> {
    await this.firstNameInput.fill(customer.firstName);
    await this.lastNameInput.fill(customer.lastName);
    await this.postalCodeInput.fill(customer.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  /** Leaves the confirmation screen for the product list. */
  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
