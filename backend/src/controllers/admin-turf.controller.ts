/** Admin turf handlers: CRUD incl. inactive turfs and image upload/delete. */ 
import { Request, RequestHandler, Response } from "express";
import * as turfService from "../services/turf.service";
import { validateTurfPayload, validateTurfListQuery, parseIdParam } from "../validators/turf.validators";
import { ApiError } from "../utils/api-error";

/** GET /api/admin/turfs — includes inactive turfs. */
export const listTurfs: RequestHandler = async (req, res, next) => {
  try {
    const query = validateTurfListQuery(req.query as Record<string, unknown>);
    const result = await turfService.listTurfs({ ...query, includeInactive: true });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/admin/turfs/:id — includes inactive turfs and all images. */
export const getTurf: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "turf id");
    const turf = await turfService.getTurfForAdmin(id);
    res.status(200).json({ success: true, data: { turf } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/turfs — create a turf. */
export const createTurf: RequestHandler = async (req, res, next) => {
  try {
    const input = validateTurfPayload(req.body);
    const adminUserId = req.user?.id;
    if (!adminUserId) {
      throw ApiError.unauthorized();
    }
    const turf = await turfService.createTurf(input, adminUserId);
    res.status(201).json({
      success: true,
      data: { turf },
      message: "Turf created successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/admin/turfs/:id — full update of the turf fields. */
export const updateTurf: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "turf id");
    const input = validateTurfPayload(req.body);
    const turf = await turfService.updateTurf(id, input);
    res.status(200).json({
      success: true,
      data: { turf },
      message: "Turf updated successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/turfs/:id — soft delete (deactivates the turf). */
export const deleteTurf: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "turf id");
    const turf = await turfService.setTurfActive(id, false);
    res.status(200).json({
      success: true,
      data: { turf },
      message: "Turf deactivated. Booking history is preserved."
    });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/turfs/:id/images — multipart image upload (field: image). */
export const uploadImage: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "turf id");
    if (!req.file) {
      throw ApiError.badRequest(
        "Upload a valid image file (JPEG, PNG or WebP, max 5 MB)."
      );
    }
    // First uploaded image automatically becomes the primary image.
    const image = await turfService.addTurfImage({
      turfId: id,
      url: `/uploads/turfs/${req.file.filename}`,
      altText: typeof req.body.altText === "string" && req.body.altText.trim()
        ? req.body.altText.trim().slice(0, 255)
        : null
    });
    res.status(201).json({
      success: true,
      data: { image },
      message: "Image uploaded successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/turfs/:id/images/:imageId — removes the image and its file. */
export const deleteImage: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const imageId = parseIdParam(req.params.imageId, "image id");
    const image = await turfService.removeTurfImage(turfId, imageId);
    res.status(200).json({
      success: true,
      data: { image },
      message: "Image deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};
