import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(2, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.string().datetime({ offset: true }).or(z.string().min(1)),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Must be greater than 0"),
  price: z.number().nonnegative("Must be 0 or greater"),
});