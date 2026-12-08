import { env } from '../../src/config/env';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

function changeCaseOfFirstLetter(value: string): string {
  const first = value.charAt(0);
  const flipped = first === first.toUpperCase() ? first.toLowerCase() : first.toUpperCase();
  return flipped + value.slice(1);
}

// The bad-password test sends the real username and a different password.
// These miss the demo admin in the other ways: another user, case, whitespace,
// empty strings, and a body that leaves a field out.
// The status stays 200. The body is the signal, and it never includes a token.
const rejectedCredentials: { label: string; body: Record<string, unknown> }[] = [
  {
    label: 'an unknown username',
    body: { username: 'nobody', password: env.bookerPassword },
  },
  {
    label: 'an empty password',
    body: { username: env.bookerUsername, password: '' },
  },
  {
    label: 'an empty username and an empty password',
    body: { username: '', password: '' },
  },
  {
    label: 'a username that differs only by case',
    body: { username: changeCaseOfFirstLetter(env.bookerUsername), password: env.bookerPassword },
  },
  {
    label: 'a password that differs only by case',
    body: { username: env.bookerUsername, password: changeCaseOfFirstLetter(env.bookerPassword) },
  },
  {
    label: 'a password with a trailing space',
    body: { username: env.bookerUsername, password: `${env.bookerPassword} ` },
  },
  {
    label: 'a username with a leading space',
    body: { username: ` ${env.bookerUsername}`, password: env.bookerPassword },
  },
  {
    label: 'a body with no fields',
    body: {},
  },
  {
    label: 'a username and no password',
    body: { username: env.bookerUsername },
  },
  {
    label: 'a password and no username',
    body: { password: env.bookerPassword },
  },
];

test.describe('auth credentials', { tag: ['@api', '@regression'] }, () => {
  test('does not return a token when the credentials are not the demo admin', async ({
    apiClient,
  }) => {
    for (const { label, body } of rejectedCredentials) {
      await test.step(label, async () => {
        const response = await apiClient.postAuthBody(body);

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        expect(await readJson(response)).toEqual({ reason: 'Bad credentials' });
      });
    }
  });
});
