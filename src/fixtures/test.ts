import { test as base, expect, type Page } from '@playwright/test';
import { BookingClient } from '../api/BookingClient';
import {
  authTokenSchema,
  createBookingResponseSchema,
  parseAs,
  type Booking,
} from '../api/schemas';
import { readJson } from '../api/readJson';
import { env } from '../config/env';
import { buildBooking } from '../data/bookingBuilder';
import { users } from '../data/users';
import { CartPage } from '../pages/CartPage';
import { CatalogLazyLoadPage } from '../pages/CatalogLazyLoadPage';
import { CatalogSliderPage } from '../pages/CatalogSliderPage';
import { CatalogSpinnerPage } from '../pages/CatalogSpinnerPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';

type CreatedBooking = {
  id: number;
  input: Booking;
};

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  catalogLazyLoadPage: CatalogLazyLoadPage;
  catalogSliderPage: CatalogSliderPage;
  catalogSpinnerPage: CatalogSpinnerPage;
  checkoutPage: CheckoutPage;
  /** A page that is already logged in as the standard user, on the inventory screen. */
  loggedInPage: Page;
  apiClient: BookingClient;
  authToken: string;
  /** A booking created for this test and deleted when the test ends. */
  booking: CreatedBooking;
};

/**
 * Custom fixtures.
 * A test asks for what it needs by name. Playwright builds it, then runs the test,
 * then runs the cleanup after `use`.
 *
 * loggedInPage depends on the built-in `page`.
 * authToken depends on apiClient.
 * booking depends on apiClient and authToken.
 * UI tests that only need the login screen should not ask for loggedInPage.
 */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  catalogLazyLoadPage: async ({ page }, use) => {
    await use(new CatalogLazyLoadPage(page));
  },

  catalogSliderPage: async ({ page }, use) => {
    await use(new CatalogSliderPage(page));
  },

  catalogSpinnerPage: async ({ page }, use) => {
    await use(new CatalogSpinnerPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard);
    await expect(page).toHaveURL(/\/inventory\.html/);
    await use(page);
  },

  apiClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  authToken: async ({ apiClient }, use) => {
    const response = await apiClient.auth(env.bookerUsername, env.bookerPassword);
    expect(response.status()).toBe(200);
    const body = parseAs(authTokenSchema, await readJson(response));
    await use(body.token);
  },

  booking: async ({ apiClient, authToken }, use) => {
    const input = buildBooking();
    const response = await apiClient.createBooking(input);
    expect(response.status()).toBe(200);
    const created = parseAs(createBookingResponseSchema, await readJson(response));

    // Shows up in the HTML report so a failed API test names the booking it used.
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    await use({ id: created.bookingid, input });

    const deleted = await apiClient.deleteBooking(created.bookingid, authToken);
    // 201 deleted, 404 already gone, 405 the test already deleted it.
    // A cleanup miss should not turn a passing test into a failure.
    if (![201, 404, 405].includes(deleted.status())) {
      console.warn(`Could not delete booking ${created.bookingid}. Status ${deleted.status()}.`);
    }
  },
});

export { expect };
