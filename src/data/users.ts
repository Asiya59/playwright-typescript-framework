/**
 * Public SauceDemo accounts.
 * Every user on this practice site shares the same password.
 * performance_glitch_user is slow on purpose, so the suite does not use it.
 * problem_user replaces every product photo with a broken image.
 * Only the problem-user spec signs in as that account.
 * error_user can sign in. Its sort control reports a failure instead of reordering.
 * Only the error-user spec signs in as that account.
 * visual_user can sign in. The backpack photo on the list is the broken image,
 * and the menu icon is marked visual_failure. The product page still shows the real photo.
 * Only the visual-user spec signs in as that account.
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
