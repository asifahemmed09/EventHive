import jwt from "jsonwebtoken";
import type { JwtPayload, SignOptions } from "jsonwebtoken";
import type { ITokenPayload } from "../types";

export const generateToken = (
  payload: ITokenPayload,
  secret: string,
  expiresIn: SignOptions["expiresIn"] = "1d",
): string => {
  return jwt.sign(payload, secret, { expiresIn });
};

export const verifyToken = (
  token: string,
  secret: string,
): JwtPayload | null => {
  try {
    const decoded = jwt.verify(token, secret);
    return typeof decoded === "string" ? null : decoded;
  } catch {
    return null;
  }
};
