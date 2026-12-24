import { z } from "zod";

const dateField = z
  .string()
  .min(1, "Date is required")
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid date format",
  });

export const createEventSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: dateField,
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Must be greater than 0"),
  price: z.number().nonnegative("Must be 0 or greater"),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(2, "Title is required").optional(),
    description: z.string().trim().min(1, "Description is required").optional(),
    category: z.string().trim().min(1, "Category is required").optional(),
    date: dateField.optional(),
    location: z.string().trim().min(1, "Location is required").optional(),
    total_seats: z.number().int().positive("Must be greater than 0").optional(),
    price: z.number().nonnegative("Must be 0 or greater").optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided",
  });