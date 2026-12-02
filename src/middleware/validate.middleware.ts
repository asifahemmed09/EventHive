import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError";

export const validateBody =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: String(issue.path[0] ?? "body"),
        message: issue.message,
      }));
      return next(new AppError("Validation Error", 400, true, errors));
    }
    req.body = result.data;
    next();
  };

export const validateParams =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: String(issue.path[0] ?? "id"),
        message: issue.message,
      }));
      return next(new AppError("Validation Error", 400, true, errors));
    }
    req.params = result.data as Record<string, string>;
    next();
  };
