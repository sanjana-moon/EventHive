import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny, ZodError } from "zod";
import { AppError } from "../utils/AppError";

export const validateRequest = (schema: ZodTypeAny) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = (result.error as ZodError).issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      return next(new AppError(400, "Validation Error", errors));
    }
    req.body = result.data;
    next();
  };
};