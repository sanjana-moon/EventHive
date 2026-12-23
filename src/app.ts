import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/globalErrorHandler";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

app.use("/api/v1/auth", authRoute);

app.use(globalErrorHandler);

export default app;