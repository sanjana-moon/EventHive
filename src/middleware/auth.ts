import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/index";
import { AppError } from "../utils/AppError";
import type { Role } from "../types";

type DecodedJwt = { id: number; role: Role };

// 1) Verify token and attach req.user
const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const rawHeader = req.headers.authorization;
    if (!rawHeader || typeof rawHeader !== "string") {
      throw new AppError(401, "Unauthorized");
    }

    // Accept both "Bearer <token>" and "<token>"
    const token = rawHeader.startsWith("Bearer ")
      ? rawHeader.slice(7).trim()
      : rawHeader.trim();

    if (!token) {
      throw new AppError(401, "Unauthorized");
    }

    let decoded: unknown;
    try {
      decoded = jwt.verify(token, config.jwt_secret);
    } catch {
      // expired, wrong signature, malformed — all become 401
      throw new AppError(401, "Unauthorized");
    }

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof (decoded as DecodedJwt).id !== "number" ||
      typeof (decoded as DecodedJwt).role !== "string"
    ) {
      throw new AppError(401, "Unauthorized");
    }

    req.user = decoded as DecodedJwt;
    next();
  } catch (error) {
    next(error);
  }
};

// 2) Role guard — assumes authenticate has already run
const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError(401, "Unauthorized");
      }

      const role = (req.user as DecodedJwt).role;
      if (!allowedRoles.includes(role)) {
        throw new AppError(403, "Forbidden");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export { authenticate, authorize };