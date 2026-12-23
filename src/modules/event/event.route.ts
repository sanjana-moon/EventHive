import { Router } from "express";
import { eventController } from "./event.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { createEventSchema } from "./event.validation";

const router = Router();

// POST /api/v1/events — organizer only
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest(createEventSchema),
  eventController.createEvent,
);

export const eventRoute = router;

// Public — no auth
router.get("/", eventController.getAllEvents);
// Public
router.get("/:id", eventController.getEventById);