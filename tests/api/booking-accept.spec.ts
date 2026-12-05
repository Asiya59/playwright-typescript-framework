import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking representation', { tag: ['@api', '@regression'] }, () => {
  test('returns the booking as JSON or XML, and rejects text/xml', async ({
    apiClient,
    authToken,
  }) => {
    // Plain letters only, so the XML step can match the text without escapes.
    const input = buildBooking({
      firstname: 'XmlGuest',
      lastname: 'HeaderCheck',
      additionalneeds: 'Breakfast',
      depositpaid: true,
    });

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      await test.step('Accept application/json returns the booking', async () => {
        const response = await apiClient.getBookingAccepting(created.bookingid, 'application/json');

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(response))).toEqual(input);
      });

      await test.step('Accept application/xml returns the same fields as XML', async () => {
        const response = await apiClient.getBookingAccepting(created.bookingid, 'application/xml');

        expect(response.status()).toBe(200);
        // The body is XML. This API labels that response as text/html.
        expect(response.headers()['content-type']).toContain('text/html');
        const xml = await response.text();
        expect(xml).toContain('<?xml');
        expect(xml).toContain(`<firstname>${input.firstname}</firstname>`);
        expect(xml).toContain(`<lastname>${input.lastname}</lastname>`);
        expect(xml).toContain(`<totalprice>${input.totalprice}</totalprice>`);
        expect(xml).toContain(`<depositpaid>${input.depositpaid}</depositpaid>`);
        expect(xml).toContain(`<checkin>${input.bookingdates.checkin}</checkin>`);
        expect(xml).toContain(`<checkout>${input.bookingdates.checkout}</checkout>`);
        expect(xml).toContain(`<additionalneeds>${input.additionalneeds}</additionalneeds>`);
      });

      await test.step('Accept text/xml is refused', async () => {
        const response = await apiClient.getBookingAccepting(created.bookingid, 'text/xml');

        // Asking for text/xml is not a 406 on this API. The body is the signal.
        expect(response.status()).toBe(418);
        expect(response.headers()['content-type']).toContain('text/plain');
        expect(await response.text()).toBe("I'm a Teapot");
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
