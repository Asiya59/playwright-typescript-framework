import { env } from '../../src/config/env';
import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking basic auth', { tag: ['@api', '@regression'] }, () => {
  test('accepts HTTP Basic for a partial update and rejects a Bearer token', async ({
    apiClient,
    authToken,
    booking,
  }) => {
    const renamed = { ...booking.input, firstname: 'BasicGuest' };

    await test.step('a Bearer token is forbidden', async () => {
      // The same token works as a cookie. The Authorization scheme is what fails.
      const updated = await apiClient.partialUpdateBookingWithBearer(
        booking.id,
        {
          firstname: 'BearerGuest',
        },
        authToken,
      );

      expect(updated.status()).toBe(403);
      expect(updated.headers()['content-type']).toContain('text/plain');
      expect(await updated.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });

    await test.step('a wrong basic password is forbidden', async () => {
      const updated = await apiClient.partialUpdateBookingWithBasicAuth(
        booking.id,
        { firstname: 'WrongBasic' },
        env.bookerUsername,
        'not-the-password',
      );

      expect(updated.status()).toBe(403);
      expect(updated.headers()['content-type']).toContain('text/plain');
      expect(await updated.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });

    await test.step('the demo admin basic credentials change only the first name', async () => {
      const updated = await apiClient.partialUpdateBookingWithBasicAuth(
        booking.id,
        { firstname: renamed.firstname },
        env.bookerUsername,
        env.bookerPassword,
      );

      expect(updated.status()).toBe(200);
      expect(updated.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(updated))).toEqual(renamed);

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(renamed);
    });
  });
});
