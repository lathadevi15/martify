import type { Request } from "express";

export type UserRole = "admin" | "customer";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}



export interface AuthenticatedUser {
  id: number;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}