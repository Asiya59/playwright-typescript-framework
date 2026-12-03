import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking auth', { tag: ['@api', '@regression'] }, () => {
  test('rejects a partial update and a delete when no token is sent', async ({
    apiClient,
    booking,
  }) => {
    // The wrong-token test sends Cookie: token=....
    // These calls send no cookie at all.
    await test.step('PATCH with no cookie is forbidden', async () => {
      const updated = await apiClient.partialUpdateBookingWithoutToken(booking.id, {
        firstname: 'ShouldNotStick',
      });

      expect(updated.status()).toBe(403);
      expect(updated.headers()['content-type']).toContain('text/plain');
      expect(await updated.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });

    await test.step('DELETE with no cookie is forbidden', async () => {
      const deleted = await apiClient.deleteBookingWithoutToken(booking.id);

      expect(deleted.status()).toBe(403);
      expect(deleted.headers()['content-type']).toContain('text/plain');
      expect(await deleted.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });
  });
});
