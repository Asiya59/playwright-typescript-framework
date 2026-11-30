/**
 * Public SauceDemo accounts.
 * Every user on this practice site shares the same password.
 * performance_glitch_user is slow on purpose, and problem_user breaks the
 * UI on purpose, so the suite does not use them.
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
} as const;

export type DemoUser = (typeof users)[keyof typeof users];
