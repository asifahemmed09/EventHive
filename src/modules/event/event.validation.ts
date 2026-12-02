import { z } from "zod";

export const positiveIdSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Invalid id")
    .transform(Number)
    .refine((id) => id > 0, "Invalid id"),
});

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
    category: z.string().trim().min(1, "Category is required"),
    date: z.iso.datetime("Invalid date"),
    location: z.string().trim().min(1, "Location is required"),
    total_seats: z
      .number()
      .int("Total seats must be an integer")
      .positive("Total seats must be greater than 0"),
    price: z.number().nonnegative("Price must be 0 or greater"),
  })
  .strict();

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").optional(),
    description: z.string().trim().min(1, "Description is required").optional(),
    category: z.string().trim().min(1, "Category is required").optional(),
    date: z.iso.datetime("Invalid date").optional(),
    location: z.string().trim().min(1, "Location is required").optional(),
    total_seats: z
      .number()
      .int("Total seats must be an integer")
      .positive("Total seats must be greater than 0")
      .optional(),
    price: z.number().nonnegative("Price must be 0 or greater").optional(),
  })
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required",
  );
