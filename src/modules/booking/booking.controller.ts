import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";

const parseId = (raw: unknown): number => {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AppError(400, "Invalid id");
  }
  return n;
};

const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req.user as { id: number }).id;
  const result = await bookingService.createBooking(req.body, userId);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: result,
  });
});

const getUserBookings = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req.user as { id: number }).id;
  const result = await bookingService.getUserBookings(userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
});

const cancelBooking = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const userId = (req.user as { id: number }).id;
  const result = await bookingService.cancelBooking(id, userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
});

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};