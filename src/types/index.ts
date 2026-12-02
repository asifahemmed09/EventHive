export interface IResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  error?: unknown;
}

export type UserRole = "attendee" | "organizer";

export interface ITokenPayload {
  id: number;
  role: UserRole;
}
