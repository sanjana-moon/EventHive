import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.number().int().positive("Event id must be a positive integer"),
  tickets_booked: z.number().int().positive("Must be at least 1"),
});