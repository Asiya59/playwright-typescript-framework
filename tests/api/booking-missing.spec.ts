import { buildBooking } from '../../src/data/bookingBuilder';
import { expect, test } from '../../src/fixtures/test';

// Far above the ids the public demo is using. GET of a missing id is 404.
// A write to that same id is not a 404: Restful Booker answers 405.
const missingId = 888_888_888;

test.describe('missing booking', { tag: ['@api', '@regression'] }, () => {
  test('rejects a write to a booking id that does not exist', async ({ apiClient, authToken }) => {
    const replacement = buildBooking();

    await test.step('PUT is method not allowed', async () => {
      const response = await apiClient.updateBooking(missingId, replacement, authToken);

      expect(response.status()).toBe(405);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Method Not Allowed');
    });

    await test.step('PATCH is method not allowed', async () => {
      const response = await apiClient.partialUpdateBooking(
        missingId,
        { firstname: 'ShouldNotCreate' },
        authToken,
      );

      expect(response.status()).toBe(405);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Method Not Allowed');
    });

    await test.step('DELETE is method not allowed', async () => {
      const response = await apiClient.deleteBooking(missingId, authToken);

      expect(response.status()).toBe(405);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Method Not Allowed');
    });

    await test.step('the id is still missing', async () => {
      const response = await apiClient.getBooking(missingId);

      expect(response.status()).toBe(404);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Not Found');
    });
  });
});
