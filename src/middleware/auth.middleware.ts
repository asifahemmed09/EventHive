import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../types";
import AppError from "../utils/AppError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";

const auth = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization;
      if (!header) throw new AppError("Unauthorized", 401);

      const token = header.startsWith("Bearer ")
        ? header.slice(7).trim()
        : header.trim();

      if (!token) throw new AppError("Unauthorized", 401);

      const decoded = jwt.verify(token, config.jwt_secret);
      if (typeof decoded === "string") throw new AppError("Unauthorized", 401);

      const payload = decoded as JwtPayload;
      const role = payload.role;
      if (
        typeof payload.id !== "number" ||
        !Number.isSafeInteger(payload.id) ||
        payload.id <= 0 ||
        (role !== "attendee" && role !== "organizer")
      ) {
        throw new AppError("Unauthorized", 401);
      }

      if (roles.length > 0 && !roles.includes(role)) {
        throw new AppError("Forbidden", 403);
      }

      req.user = { id: payload.id, role };
      next();
    } catch (error) {
      if (error instanceof AppError) return next(error);
      if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError
      ) {
        return next(new AppError("Unauthorized", 401));
      }
      next(error);
    }
  };
};

export default auth;
