import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import { authenticate, authorize } from "./middleware/auth";
import globalErrorHandler from "./middleware/globalErrorHandler";

import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/events", eventRoute);

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

app.use("/api/v1/auth", authRoute);

// TEMP debug — remove after verifying auth
app.get("/api/v1/_whoami", authenticate, (req, res) => {
  res.json({ success: true, message: "ok", data: req.user });
});

app.get(
  "/api/v1/_organizer-only",
  authenticate,
  authorize("organizer"),
  (_req, res) => {
    res.json({ success: true, message: "ok", data: null });
  },
);

// MUST be last
app.use(globalErrorHandler);

export default app;