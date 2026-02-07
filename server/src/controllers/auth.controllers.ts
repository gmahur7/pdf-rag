import { Response, NextFunction } from "express";
import { AuthRequest } from "../types/expres";
import { AppError } from "../middlewares/error.handler";
import {
  getUserByIdService,
  loginService,
  logoutAllDevicesService,
  logoutService,
  refreshTokenService,
  registerService,
} from "../services/auth.service";
import type {
  LoginInput,
  RegisterInput,
  RefreshTokenInput,
} from "../validations/auth.validator";

export const register = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = req.validated as RegisterInput;
    const { user, tokens } = await registerService(validatedData);

    return void res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });
  } catch (error: any) {
    return void next(new AppError(error.message, 400));
  }
};

// Login
export const login = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedData = req.validated as LoginInput;
    const { user, tokens } = await loginService(validatedData);

    return void res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });
  } catch (error: any) {
    return void next(new AppError(error.message, 401));
  }
};

// Refresh token
export const refresh = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.validated as RefreshTokenInput;
    const { accessToken } = await refreshTokenService(refreshToken);

    return void res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: { accessToken },
    });
  } catch (error: any) {
    return void next(new AppError(error.message, 401));
  }
};

// Get current user
export const me = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      throw new AppError("User not authenticated", 401);
    }

    const user = await getUserByIdService(req.user.id);

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error: any) {
    next(new AppError(error.message, 401));
  }
};

// Logout
export const logout = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await logoutService(refreshToken);
    }

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error: any) {
    next(new AppError(error.message, 400));
  }
};

// Logout all devices
export const logoutAll = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      throw new AppError("User not authenticated", 401);
    }

    await logoutAllDevicesService(req.user.id);

    res.status(200).json({
      success: true,
      message: "Logged out from all devices",
    });
  } catch (error: any) {
    next(new AppError(error.message, 400));
  }
};
