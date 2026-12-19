/** Auth handlers (register, login, profile, password change). Thin layer: validate input, call auth.service, wrap the answer in the JSON envelope. */ 
import { Request, RequestHandler, Response } from "express";
import * as authService from "../services/auth.service";
import { getCurrentUser } from "../services/auth.service";
import { validateLogin, validateRegister } from "../validators/auth.validators";
import {
  validatePasswordChange,
  validateProfileUpdate
} from "../validators/profile.validators";

export const register: RequestHandler = async (req, res, next) => {
  try {
    const input = validateRegister(req.body);
    const session = await authService.register(input);
    res.status(201).json({
      success: true,
      data: session,
      message: "Account created successfully."
    });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const input = validateLogin(req.body);
    const session = await authService.login(input);
    res.status(200).json({
      success: true,
      data: session,
      message: "Signed in successfully."
    });
  } catch (error) {
    next(error);
  }
};

export const me: RequestHandler = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user!.id);
    res.status(200).json({
      success: true,
      data: { user },
      message: "Current user."
    });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/auth/me — update the signed-in user's name and phone. */
export const updateMe: RequestHandler = async (req, res, next) => {
  try {
    const input = validateProfileUpdate(req.body);
    const user = await authService.updateUserProfile(req.user!.id, input);
    res.status(200).json({
      success: true,
      data: { user },
      message: "Profile updated successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/auth/me/password — change password (current password verified). */
export const updatePassword: RequestHandler = async (req, res, next) => {
  try {
    const input = validatePasswordChange(req.body);
    await authService.changePassword(req.user!.id, input);
    res.status(200).json({
      success: true,
      message: "Password changed successfully."
    });
  } catch (error) {
    next(error);
  }
};
