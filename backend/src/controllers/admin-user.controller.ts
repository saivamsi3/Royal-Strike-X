/** Admin user handlers: list with stats, detail, deactivate/reactivate accounts. */ 
import { RequestHandler } from "express";
import * as adminUserService from "../services/admin-user.service";
import {
  validateAdminUserQuery
} from "../validators/profile.validators";
import { parseIdParam } from "../validators/turf.validators";
import { ApiError } from "../utils/api-error";

/** GET /api/admin/users?search=&role=&page=&limit= */
export const listUsers: RequestHandler = async (req, res, next) => {
  try {
    const query = validateAdminUserQuery(req.query as Record<string, unknown>);
    const result = await adminUserService.listCustomers(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/admin/users/:id — user detail with activity statistics. */
export const getUser: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "user id");
    const result = await adminUserService.getUserDetail(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/admin/users/:id/status — body: { isActive }. */
export const updateUserStatus: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "user id");
    const isActive = (req.body as { isActive?: unknown })?.isActive;
    if (typeof isActive !== "boolean") {
      throw ApiError.badRequest("Validation failed", ["isActive must be true or false."]);
    }
    const user = await adminUserService.setUserActiveStatus(id, isActive, req.user!.id);
    res.status(200).json({
      success: true,
      data: { user },
      message: isActive ? "Account re-activated." : "Account deactivated."
    });
  } catch (error) {
    next(error);
  }
};
