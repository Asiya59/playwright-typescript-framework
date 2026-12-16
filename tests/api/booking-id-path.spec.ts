import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The server keeps a leading integer and ignores the rest of the segment,
// the same way parseInt does. 0, a negative, and a word have no booking.
// A large positive id that was never created is a different test.
const missingSegments = ['0', '-1', 'abc'] as const;

test.describe('booking id path', { tag: ['@api', '@regression'] }, () => {
  test('reads a suffixed booking id and rejects zero, a negative, and a word', async ({
    apiClient,
    booking,
  }) => {
    await test.step('a fractional suffix still returns this booking', async () => {
      const response = await apiClient.getBookingAt(`${booking.id}.5`);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(response))).toEqual(booking.input);
    });

    await test.step('letters after the id still return this booking', async () => {
      const response = await apiClient.getBookingAt(`${booking.id}abc`);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(response))).toEqual(booking.input);
    });

    for (const segment of missingSegments) {
      await test.step(`GET /booking/${segment} is not found`, async () => {
        const response = await apiClient.getBookingAt(segment);

        expect(response.status()).toBe(404);
        expect(response.headers()['content-type']).toContain('text/plain');
        expect(await response.text()).toBe('Not Found');
      });
    }
  });
});
