import { Response, NextFunction } from "express";
import { JWTService } from "../utils/jwt";
import { AuthRequest } from "../types/expres";

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
):Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
       res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader?.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const payload = JWTService.verifyAccessToken(token!);

    // Attach user to request
    req.user = {
      id: payload.userId,
      email: payload.email,
      name: "", // Will be fetched in controller if needed
    };

    next();
  } catch (error: any) {
     res.status(401).json({
      success: false,
      message: error.message || "Invalid token",
    });
  }
};
