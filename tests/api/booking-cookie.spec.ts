import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The token is a cookie value, not a Bearer token. This case is about the
// cookie text itself: the name is case-sensitive, quotes around the value are
// fine, and an extra cookie does not hide the token. A wrong token value, a
// missing cookie, and a Bearer header are covered in other specs.
test.describe('booking cookie', { tag: ['@api', '@regression'] }, () => {
  test('accepts a quoted token and an extra cookie, and refuses a mistyped cookie', async ({
    apiClient,
    authToken,
    booking,
  }) => {
    const withNeeds = { ...booking.input, additionalneeds: 'Window seat' };
    const renamed = { ...withNeeds, firstname: 'QuotedGuest' };

    await test.step('an extra cookie in front of the token still updates', async () => {
      const response = await apiClient.partialUpdateBookingWithCookie(
        booking.id,
        { additionalneeds: 'Window seat' },
        `theme=dark; token=${authToken}`,
      );

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(response))).toEqual(withNeeds);
    });

    await test.step('a quoted token is accepted', async () => {
      const response = await apiClient.partialUpdateBookingWithCookie(
        booking.id,
        { firstname: 'QuotedGuest' },
        `token="${authToken}"`,
      );

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(response))).toEqual(renamed);
    });

    await test.step('a cookie named Token, with a capital T, is forbidden', async () => {
      const response = await apiClient.partialUpdateBookingWithCookie(
        booking.id,
        { lastname: 'ShouldNotStick' },
        `Token=${authToken}`,
      );

      expect(response.status()).toBe(403);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Forbidden');
    });

    await test.step('an empty token cookie is forbidden', async () => {
      const response = await apiClient.partialUpdateBookingWithCookie(
        booking.id,
        { totalprice: 1 },
        'token=',
      );

      expect(response.status()).toBe(403);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Forbidden');
    });

    await test.step('prefixing the token with Bearer is forbidden', async () => {
      const response = await apiClient.partialUpdateBookingWithCookie(
        booking.id,
        { depositpaid: !booking.input.depositpaid },
        `token=Bearer ${authToken}`,
      );

      expect(response.status()).toBe(403);
      expect(response.headers()['content-type']).toContain('text/plain');
      expect(await response.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(renamed);
    });
  });
});
