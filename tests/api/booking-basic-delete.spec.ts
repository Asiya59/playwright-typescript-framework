import { env } from '../../src/config/env';
import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking basic delete', { tag: ['@api', '@regression'] }, () => {
  test('accepts HTTP Basic for a delete and rejects a wrong password', async ({
    apiClient,
    booking,
  }) => {
    await test.step('a wrong basic password is forbidden', async () => {
      const deleted = await apiClient.deleteBookingWithBasicAuth(
        booking.id,
        env.bookerUsername,
        'not-the-password',
      );

      expect(deleted.status()).toBe(403);
      expect(deleted.headers()['content-type']).toContain('text/plain');
      expect(await deleted.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });

    await test.step('the demo admin basic credentials delete the booking', async () => {
      const deleted = await apiClient.deleteBookingWithBasicAuth(
        booking.id,
        env.bookerUsername,
        env.bookerPassword,
      );

      // Delete returns 201 and the plain text "Created", same as a cookie delete.
      expect(deleted.status()).toBe(201);
      expect(deleted.headers()['content-type']).toContain('text/plain');
      expect(await deleted.text()).toBe('Created');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(404);
      expect(fetched.headers()['content-type']).toContain('text/plain');
      expect(await fetched.text()).toBe('Not Found');
    });
  });
});
