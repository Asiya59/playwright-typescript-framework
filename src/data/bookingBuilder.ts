import { faker } from '@faker-js/faker';
import type { Booking } from '../api/schemas';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * A valid booking body.
 * Pass `overrides` when a test needs one field to be a specific value.
 * Dates are local calendar days in yyyy-mm-dd, which is what the API stores.
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = faker.date.soon({ days: 30 });
  const checkout = new Date(checkin);
  checkout.setDate(checkin.getDate() + faker.number.int({ min: 1, max: 5 }));

  const booking: Booking = {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 500 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: formatDate(checkin),
      checkout: formatDate(checkout),
    },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Extra pillow']),
  };

  return {
    ...booking,
    ...overrides,
    bookingdates: {
      ...booking.bookingdates,
      ...overrides.bookingdates,
    },
  };
}
