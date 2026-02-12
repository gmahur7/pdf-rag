import jwt, { SignOptions } from "jsonwebtoken";
import { JWTPayload, TokenResponse } from "../types/auth.types";
import logger from "./logger";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET ?? "Access";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? "Refresh";
const ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION || "15m";
const REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || "7d";

export class JWTService {
  // Generate access token
  static generateAccessToken(payload: JWTPayload): string {
    logger.info("accesss")
    return jwt.sign(payload, ACCESS_SECRET, {
      expiresIn: ACCESS_EXPIRATION,
    } as SignOptions);
  }

  // Generate refresh token
  static generateRefreshToken(payload: JWTPayload): string {
    logger.info("accesrefreshss")
    return jwt.sign(payload, REFRESH_SECRET, {
      expiresIn: REFRESH_EXPIRATION,
    } as SignOptions);
  }

  // Generate both tokens
  static generateTokens(payload: JWTPayload): TokenResponse {
    return {
      
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  // Verify access token
  static verifyAccessToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, ACCESS_SECRET) as JWTPayload;
    } catch (error) {
      throw new Error("Invalid or expired access token");
    }
  }

  // Verify refresh token
  static verifyRefreshToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
    } catch (error) {
      throw new Error("Invalid or expired refresh token");
    }
  }

  // Get expiration time for refresh token
  static getRefreshTokenExpiration(): Date {
    const expiresIn = REFRESH_EXPIRATION;
    const match = expiresIn.match(/^(\d+)([smhd])$/);

    if (!match || match[1] === undefined || match[2] === undefined) {
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Default 7 days
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    const ms = multipliers[unit] ?? 24 * 60 * 60 * 1000;

    return new Date(Date.now() + value * ms);
  }
}
