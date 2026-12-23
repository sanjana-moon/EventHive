import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";
import { asyncHandler } from "../../utils/asyncHandler";

const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const organizerId = (req.user as { id: number }).id;
  const result = await eventService.createEvent(req.body, organizerId);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
});

export const eventController = { createEvent };