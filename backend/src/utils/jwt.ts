/** Small helpers to sign and verify JWT tokens (jsonwebtoken). */ 
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessTokenPayload {
  /** User id as a string (JWT standard subject claim). */
  sub: string;
  email: string;
  role: "customer" | "admin";
}

export function signAccessToken(payload: AccessTokenPayload): string {
  const options: jwt.SignOptions = {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"]
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwtSecret) as AccessTokenPayload;
}
