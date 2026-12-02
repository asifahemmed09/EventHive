import { z } from "zod";

export const bookingSchema = z
  .object({
    event_id: z
      .number()
      .int("event_id must be an integer")
      .positive("Invalid event_id"),
    tickets_booked: z
      .number()
      .int("tickets_booked must be an integer")
      .positive("Must be at least 1"),
  })
  .strict();

export const bookingIdSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Invalid id")
    .transform(Number)
    .refine((id) => id > 0, "Invalid id"),
});
