import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import { JWTService } from "../utils/jwt";
import { RegisterInput, LoginInput } from "../validations/auth.validator";
import { UserResponse, TokenResponse } from "../types/auth.types";
import logger from "../utils/logger";

export const registerService = async (
  data: RegisterInput,
): Promise<{ user: UserResponse; tokens: TokenResponse }> => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const tokens = JWTService.generateTokens({
    userId: user.id,
    email: user.email,
  });

  await prisma.refreshToken.create({
    data: {
      token: tokens.refreshToken,
      userId: user.id,
      expiresAt: JWTService.getRefreshTokenExpiration(),
    },
  });

  return { user, tokens };
};

// Login user
export const loginService = async (
  data: LoginInput,
): Promise<{ user: UserResponse; tokens: TokenResponse }> => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  logger.info("yaha kon aaya");

  const tokens = JWTService.generateTokens({
    userId: user.id,
    email: user.email,
  });

  logger.info("main aaya");
  
  await prisma.refreshToken.create({
    data: {
      token: tokens.refreshToken,
      userId: user.id,
      expiresAt: JWTService.getRefreshTokenExpiration(),
    },
  });

  const { password: _, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, tokens };
};

// Refresh access token
export const refreshTokenService = async (
  refreshToken: string,
): Promise<{ accessToken: string }> => {
  let payload;
  try {
    payload = JWTService.verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new Error("Invalid refresh token");
  }

  // Check if token exists in database
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  });

  if (!storedToken) {
    throw new Error("Refresh token not found");
  }

  // Check if token is expired
  if (storedToken.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    throw new Error("Refresh token expired");
  }

  // Generate new access token
  const accessToken = JWTService.generateAccessToken({
    userId: payload.userId,
    email: payload.email,
  });

  return { accessToken };
};

// Get user by ID
export const getUserByIdService = async (
  userId: string,
): Promise<UserResponse> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

// Logout (invalidate refresh token)
export const logoutService = async (refreshToken: string): Promise<void> => {
  await prisma.refreshToken.deleteMany({
    where: { token: refreshToken },
  });
};

// Logout all devices (delete all refresh tokens for user)
export const logoutAllDevicesService = async (
  userId: string,
): Promise<void> => {
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
};
