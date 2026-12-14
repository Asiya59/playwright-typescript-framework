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

// Plain letters and digits only, so the XML does not need escapes.
function bookingXml(booking: Booking): string {
  return [
    '<booking>',
    `<firstname>${booking.firstname}</firstname>`,
    `<lastname>${booking.lastname}</lastname>`,
    `<totalprice>${booking.totalprice}</totalprice>`,
    `<depositpaid>${booking.depositpaid}</depositpaid>`,
    '<bookingdates>',
    `<checkin>${booking.bookingdates.checkin}</checkin>`,
    `<checkout>${booking.bookingdates.checkout}</checkout>`,
    '</bookingdates>',
    `<additionalneeds>${booking.additionalneeds}</additionalneeds>`,
    '</booking>',
  ].join('');
}

test.describe('booking xml create', { tag: ['@api', '@regression'] }, () => {
  test('stores a booking from text/xml and rejects other content types', async ({
    apiClient,
    authToken,
  }) => {
    const suffix = faker.string.alphanumeric(10);
    const input = buildBooking({
      firstname: `Xml${suffix}`,
      lastname: 'Header',
      additionalneeds: 'XML breakfast',
      depositpaid: true,
    });

    // GET with Accept: text/xml is refused (418). POST with Content-Type: text/xml is stored.
    // application/xml and text/plain are not. Those two must not leave a booking behind.
    const createdResponse = await apiClient.postBookingRaw(bookingXml(input), 'text/xml');
    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json');
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      expect(created.booking).toEqual(input);

      await test.step('the booking can be read back as JSON', async () => {
        const fetched = await apiClient.getBooking(created.bookingid);

        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(input);
      });

      await test.step('application/xml is refused and stores nothing', async () => {
        const rejected = buildBooking({
          firstname: `NoXml${suffix}`,
          lastname: 'Header',
          additionalneeds: 'XML breakfast',
          depositpaid: true,
        });
        const response = await apiClient.postBookingRaw(bookingXml(rejected), 'application/xml');

        expect(response.status()).toBe(500);
        expect(response.headers()['content-type']).toContain('text/plain');
        expect(await response.text()).toBe('Internal Server Error');

        const search = await apiClient.getBookingIds({
          firstname: rejected.firstname,
          lastname: rejected.lastname,
        });
        expect(search.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(search))).toEqual([]);
      });

      await test.step('text/plain is refused and stores nothing', async () => {
        const rejected = buildBooking({
          firstname: `Plain${suffix}`,
          lastname: 'Header',
          additionalneeds: 'XML breakfast',
          depositpaid: true,
        });
        const response = await apiClient.postBookingRaw(bookingXml(rejected), 'text/plain');

        expect(response.status()).toBe(500);
        expect(response.headers()['content-type']).toContain('text/plain');
        expect(await response.text()).toBe('Internal Server Error');

        const search = await apiClient.getBookingIds({
          firstname: rejected.firstname,
          lastname: rejected.lastname,
        });
        expect(search.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(search))).toEqual([]);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
