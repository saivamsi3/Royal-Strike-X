/** The bouncer for private routes: requireAuth checks the JWT and attaches req.user; requireRole("admin") blocks non-admins. */ 
import { NextFunction, Request, RequestHandler, Response } from "express";
import { ApiError } from "../utils/api-error";
import { verifyAccessToken } from "../utils/jwt";
import { findUserById, User, UserRole } from "../database/user.repository";
import { assertRole } from "../services/auth.service";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/** Verifies the Bearer JWT and loads the user from the database. */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw ApiError.unauthorized();
    }

    const payload = verifyAccessToken(header.slice("Bearer ".length));
    const user = await findUserById(Number(payload.sub));
    if (!user) {
      throw ApiError.unauthorized("Invalid or expired token.");
    }
    // Deactivated accounts are rejected on every request, not just login.
    if (!user.is_active) {
      throw ApiError.forbidden("This account has been deactivated.");
    }

    req.user = {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else {
      next(ApiError.unauthorized("Invalid or expired token."));
    }
  }
};

/** Role-based authorization. Must run after requireAuth. */
export function requireRole(role: UserRole): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(ApiError.unauthorized());
      return;
    }
    try {
      assertRole(req.user, role);
      next();
    } catch (error) {
      next(error);
    }
  };
}
