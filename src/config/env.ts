import path from 'path';
import dotenv from 'dotenv';

// Load a local .env when one exists. CI does not need the file:
// the defaults below are the public demo apps.
// quiet: the "injected env" line would print once per worker and hide the test names.
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

function envOr(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value ? value : fallback;
}

/**
 * One place for hosts and the demo API account.
 * Override any value with an environment variable or a gitignored .env file.
 * The password is the public Restful Booker demo password, not a secret.
 */
export const env = {
  uiBaseUrl: envOr('UI_BASE_URL', 'https://www.saucedemo.com'),
  apiBaseUrl: envOr('API_BASE_URL', 'https://restful-booker.herokuapp.com'),
  bookerUsername: envOr('BOOKER_USERNAME', 'admin'),
  bookerPassword: envOr('BOOKER_PASSWORD', 'password123'),
};
