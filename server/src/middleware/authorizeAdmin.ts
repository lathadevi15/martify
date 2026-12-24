import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";

export const authorizeAdmin: RequestHandler = (req, res, next) => {
  const authenticatedReq = req as AuthenticatedRequest;

  if (!authenticatedReq.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  if (authenticatedReq.user.role !== "admin") {
    res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
    return;
  }

  next();
};