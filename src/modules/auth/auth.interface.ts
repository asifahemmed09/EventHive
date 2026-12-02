import type { UserRole } from "../../types";

export interface ISignupRequest {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
}
