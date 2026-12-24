import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check whether the Authorization header exists.
    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: "Access token is required",
      });
      return;
    }

    // Extract the Bearer token.
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token || authHeader.split(" ").length !== 2) {
      res.status(401).json({
        success: false,
        message: "Invalid authorization header format",
      });
      return;
    }

    // Verify the JWT.
    const decoded = verifyAccessToken(token);

    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
      return;
    }

    // Attach authenticated user information to the request.
    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.user = {
      id: userId,
      role: decoded.role,
    };

    // Continue to the next middleware or controller.
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};