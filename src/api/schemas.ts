import { z } from 'zod';

/**
 * Runtime checks for the Restful Booker JSON we depend on.
 * The same objects also give us TypeScript types via z.infer,
 * so the compiler and the tests share one description of the body.
 * Extra fields are allowed. A new optional field should not fail the suite.
 */

const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const bookingSchema = z.object({
  firstname: z.string().min(1),
  lastname: z.string().min(1),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: z.object({
    checkin: dateText,
    checkout: dateText,
  }),
  additionalneeds: z.string().optional(),
});

export const createBookingResponseSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

export const authTokenSchema = z.object({
  token: z.string().min(1),
});

/** GET /booking returns ids, not full booking bodies. */
export const bookingIdSchema = z.object({
  bookingid: z.number().int().positive(),
});

export const bookingIdListSchema = z.array(bookingIdSchema);

export type Booking = z.infer<typeof bookingSchema>;
export type CreateBookingResponse = z.infer<typeof createBookingResponseSchema>;

/** Turn a schema miss into one readable test error. */
export function parseAs<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Response did not match the schema. ${details}`);
  }
  return result.data;
}
