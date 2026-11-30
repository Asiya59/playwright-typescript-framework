import { faker } from '@faker-js/faker';

export type Customer = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

/** A new shopper for each checkout, so tests do not depend on a fixed name. */
export function buildCustomer(): Customer {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.string.numeric(5),
  };
}
