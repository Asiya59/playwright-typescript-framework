import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking additional needs text', { tag: ['@api', '@regression'] }, () => {
  test('stores additional needs with surrounding spaces and an emoji', async ({
    apiClient,
    authToken,
  }) => {
    // Guest names are trimmed on create. additionalneeds is not, so the
    // spaces and the emoji have to come back unchanged. A unique suffix
    // keeps this guest off other bookings on the public API.
    const suffix = faker.string.alphanumeric(10);
    const createdNeeds = `  Late checkout ${suffix} 🍵  `;
    const patchedNeeds = `  Extra pillow ${suffix} 🍵  `;
    const input = buildBooking({
      firstname: `Needs${suffix}`,
      lastname: `Guest${suffix}`,
      additionalneeds: createdNeeds,
    });

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json; charset=utf-8');
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      expect(created.booking).toEqual(input);

      await test.step('the read keeps the spaces and the emoji', async () => {
        const fetched = await apiClient.getBooking(created.bookingid);

        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json; charset=utf-8');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(input);
      });

      await test.step('a partial update keeps a different spaced value', async () => {
        const patched = await apiClient.partialUpdateBooking(
          created.bookingid,
          { additionalneeds: patchedNeeds },
          authToken,
        );

        expect(patched.status()).toBe(200);
        expect(patched.headers()['content-type']).toContain('application/json; charset=utf-8');
        expect(parseAs(bookingSchema, await readJson(patched))).toEqual({
          ...input,
          additionalneeds: patchedNeeds,
        });

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json; charset=utf-8');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
          ...input,
          additionalneeds: patchedNeeds,
        });
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
