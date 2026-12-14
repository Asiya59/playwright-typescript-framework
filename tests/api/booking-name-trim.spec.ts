import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import {
  bookingIdListSchema,
  bookingSchema,
  createBookingResponseSchema,
  parseAs,
  type Booking,
} from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking name whitespace', { tag: ['@api', '@regression'] }, () => {
  test('trims a guest name on create and keeps spaces on patch', async ({
    apiClient,
    authToken,
  }) => {
    // A unique suffix keeps this guest off other bookings on the public API.
    // The padded name is what we send. Create stores the trimmed one.
    const suffix = faker.string.alphanumeric(10);
    const paddedFirst = `  Ada ${suffix}  `;
    const trimmedFirst = `Ada ${suffix}`;
    // The double space sits in the middle, so trimming the ends must not collapse it.
    const lastname = `Lo  ${suffix}`;
    const generated = buildBooking({
      firstname: paddedFirst,
      lastname,
      additionalneeds: 'Tea',
    });
    const sent: Record<string, unknown> = {
      ...generated,
      nickname: 'skip-me',
    };
    const stored: Booking = {
      ...generated,
      firstname: trimmedFirst,
    };

    const createdResponse = await apiClient.postBookingBody(sent);
    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json');
    // Compare the raw JSON before the schema parse. The schema drops unknown keys,
    // and this step is here to prove the API dropped nickname itself.
    const raw = await readJson(createdResponse);
    expect(raw).toEqual({
      bookingid: expect.any(Number),
      booking: stored,
    });
    const created = parseAs(createBookingResponseSchema, raw);
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      await test.step('the read matches the trimmed name, without the extra field', async () => {
        const fetched = await apiClient.getBooking(created.bookingid);

        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(stored);
      });

      await test.step('search uses the trimmed name and misses the padded one', async () => {
        const exact = await apiClient.getBookingIds({
          firstname: trimmedFirst,
          lastname,
        });

        expect(exact.status()).toBe(200);
        expect(exact.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingIdListSchema, await readJson(exact))).toEqual([
          { bookingid: created.bookingid },
        ]);

        const padded = await apiClient.getBookingIds({
          firstname: paddedFirst,
          lastname,
        });

        expect(padded.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(padded))).toEqual([]);
      });

      await test.step('a partial update keeps the surrounding spaces', async () => {
        // Create trims. PATCH does not. The search follows whatever is stored.
        const withSpaces: Booking = { ...stored, firstname: paddedFirst };
        const patched = await apiClient.partialUpdateBooking(
          created.bookingid,
          { firstname: paddedFirst },
          authToken,
        );

        expect(patched.status()).toBe(200);
        expect(patched.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(patched))).toEqual(withSpaces);

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(withSpaces);

        const padded = await apiClient.getBookingIds({
          firstname: paddedFirst,
          lastname,
        });
        expect(padded.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(padded))).toEqual([
          { bookingid: created.bookingid },
        ]);

        const trimmed = await apiClient.getBookingIds({
          firstname: trimmedFirst,
          lastname,
        });
        expect(trimmed.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(trimmed))).toEqual([]);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
