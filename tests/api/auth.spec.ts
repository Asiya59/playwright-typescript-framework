import { env } from '../../src/config/env';
import { authTokenSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// These tests use the API client only, so Playwright does not launch a browser.
test.describe('auth', { tag: ['@api', '@regression'] }, () => {
  test('returns a token for the demo admin', { tag: '@smoke' }, async ({ apiClient }) => {
    const response = await apiClient.auth(env.bookerUsername, env.bookerPassword);

    expect(response.status()).toBe(200);
    const body = parseAs(authTokenSchema, await readJson(response));
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('does not return a token for a bad password', async ({ apiClient }) => {
    const response = await apiClient.auth(env.bookerUsername, 'not-the-password');

    // This endpoint answers 200 even when the password is wrong.
    // The body is the real signal: a reason, and no token.
    expect(response.status()).toBe(200);
    expect(await readJson(response)).toEqual({ reason: 'Bad credentials' });
  });
});
