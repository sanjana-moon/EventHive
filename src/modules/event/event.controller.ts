import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";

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

const getAllEvents = asyncHandler(async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const result = await eventService.getAllEvents(search);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
});

const parseId = (raw: unknown): number => {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AppError(400, "Invalid id");
  }
  return n;
};

const getEventById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const result = await eventService.getEventById(id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
});

const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const userId = (req.user as { id: number }).id;
  const result = await eventService.updateEvent(id, req.body, userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
});

const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const userId = (req.user as { id: number }).id;
  await eventService.deleteEvent(id, userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
});

export const eventController = { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent };