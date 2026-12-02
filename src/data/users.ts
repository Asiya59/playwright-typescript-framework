/**
 * Public SauceDemo accounts.
 * Every user on this practice site shares the same password.
 * performance_glitch_user is slow on purpose, and problem_user breaks the
 * UI on purpose, so those two accounts are not used here.
 * error_user can sign in. Its sort control reports a failure instead of reordering.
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
  errorUser: {
    username: 'error_user',
    password: 'secret_sauce',
  },
} as const;

export type DemoUser = (typeof users)[keyof typeof users];
