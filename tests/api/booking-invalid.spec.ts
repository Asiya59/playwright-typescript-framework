import { expect, test } from '../../src/fixtures/test';

test.describe('invalid booking', { tag: ['@api', '@regression'] }, () => {
  test('rejects a booking body that is not a complete booking', async ({ apiClient }) => {
    await test.step('a body that is not JSON', async () => {
      const response = await apiClient.postBookingBody('{not json');

      expect(response.status()).toBe(400);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Bad Request');
    });

    await test.step('JSON that is missing every booking field', async () => {
      const response = await apiClient.postBookingBody({});

      // A missing field is not a 400 on this API. The server fails the create.
      expect(response.status()).toBe(500);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Internal Server Error');
    });
  });
});
