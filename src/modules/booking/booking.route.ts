import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authenticate } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { createBookingSchema } from "./booking.validation";

const router = Router();

// POST /api/v1/bookings
router.post(
  "/",
  authenticate,
  validateRequest(createBookingSchema),
  bookingController.createBooking,
);

// GET /api/v1/bookings
router.get("/", authenticate, bookingController.getUserBookings);

// PATCH /api/v1/bookings/:id/cancel
router.patch("/:id/cancel", authenticate, bookingController.cancelBooking);

export const bookingRoute = router;