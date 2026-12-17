/**
 * Public SauceDemo accounts.
 * Every user on this practice site shares the same password.
 * performance_glitch_user can sign in. The inventory page blocks the main thread
 * for about five seconds before the products are painted. The catalog is the normal one.
 * Price low to high still reorders that catalog after it paints.
 * Checkout still completes after that paint: the bike light can be ordered,
 * and the cart badge is gone on the thank-you page.
 * Logout after that paint returns to the login form, and the products page
 * is closed again. The glitch-logout spec checks that.
 * Only the glitch-user, glitch-sort, glitch-checkout, and glitch-logout specs
 * sign in as that account.
 * problem_user replaces every product photo on the list with a broken image.
 * Each product link opens the next id. The backpack opens the fleece, and
 * the fleece opens item 6, "ITEM NOT FOUND", priced at $√-1, with the broken image.
 * The address bar is not off by one. Opening /inventory-item.html?id=4 still
 * shows the backpack, and id 5 still shows the fleece. Both pages use the real photo.
 * Adding the backpack from that page puts the backpack in the cart, not the fleece.
 * A real item page still shows that item's photo. Unlike visual_user, every
 * list photo is broken, not only the first one.
 * On checkout, keystrokes in the last name field do not stay there.
 * Each character is written into the first name, and the last name stays empty,
 * so the form still asks for a last name.
 * Only the problem-user, problem-checkout, problem-item, and problem-item-url specs
 * sign in as that account.
 * error_user can sign in. Its sort control reports a failure instead of reordering.
 * Remove on the product list throws, and the item stays in the cart.
 * Remove on the cart page still works.
 * On checkout, a keystroke in the last name throws, and the form still continues
 * because this account skips the last-name required check.
 * Finish calls a method that does not exist, so the order stays on the overview
 * and the cart is not cleared.
 * Only the error-user, error-user-remove, and error-user-checkout specs sign in as that account.
 * visual_user can sign in. On the default list the backpack is first, and that
 * photo is the broken image. The menu icon is marked visual_failure.
 * The product page still shows the real photo.
 * A price sort reorders the names by the real shelf prices. The broken photo
 * stays in the first slot, so it lands on the onesie, and the backpack shows
 * its real photo.
 * The visual-user spec checks the default list and the item page.
 * The visual-sort spec checks the photo after a price sort.
 * The cart-handoff spec also signs in as visual_user, after standard_user logs out,
 * to show the cart stays in the browser. It does not check the photos.
 */
export const users = {
  standard: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  lockedOut: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  glitch: {
    username: 'performance_glitch_user',
    password: 'secret_sauce',
  },
  problem: {
    username: 'problem_user',
    password: 'secret_sauce',
  },
  errorUser: {
    username: 'error_user',
    password: 'secret_sauce',
  },
  visual: {
    username: 'visual_user',
    password: 'secret_sauce',
  },
} as const;

export type DemoUser = (typeof users)[keyof typeof users];
