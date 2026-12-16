import { env } from '../../src/config/env';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// POST /auth draws 15 hex characters. It does not set a cookie.
// The smoke test only checks that some token came back.
const tokenShape = /^[0-9a-f]{15}$/;

test.describe('auth token', { tag: ['@api', '@regression'] }, () => {
  test('returns a 15-character token and does not set a cookie', async ({ apiClient }) => {
    await test.step('two admin logins return different hex tokens and no cookie', async () => {
      const first = await apiClient.auth(env.bookerUsername, env.bookerPassword);
      const second = await apiClient.auth(env.bookerUsername, env.bookerPassword);

      expect(first.status()).toBe(200);
      expect(second.status()).toBe(200);
      expect(first.headers()['content-type']).toContain('application/json');
      expect(second.headers()['content-type']).toContain('application/json');
      expect(first.headers()['set-cookie']).toBeUndefined();
      expect(second.headers()['set-cookie']).toBeUndefined();

      const firstBody = await readJson(first);
      const secondBody = await readJson(second);
      expect(firstBody).toEqual({ token: expect.stringMatching(tokenShape) });
      expect(secondBody).toEqual({ token: expect.stringMatching(tokenShape) });
      expect(secondBody).not.toEqual(firstBody);
    });

    await test.step('an extra field still returns a token of that shape', async () => {
      const response = await apiClient.postAuthBody({
        username: env.bookerUsername,
        password: env.bookerPassword,
        role: 'admin',
      });

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(response.headers()['set-cookie']).toBeUndefined();
      expect(await readJson(response)).toEqual({ token: expect.stringMatching(tokenShape) });
    });

    await test.step('text/plain is refused even when the password is right', async () => {
      const response = await apiClient.postAuthRaw(
        JSON.stringify({
          username: env.bookerUsername,
          password: env.bookerPassword,
        }),
        'text/plain',
      );

      // The bytes are the admin password. The content type is not JSON, so this is not a token.
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(await readJson(response)).toEqual({ reason: 'Bad credentials' });
    });
  });
});
