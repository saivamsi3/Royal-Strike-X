/** Public turf handlers: listing with filters, popular locations, turf detail. */ 
import { Request, RequestHandler, Response } from "express";
import * as turfService from "../services/turf.service";
import { validateTurfListQuery, parseIdParam } from "../validators/turf.validators";

/** GET /api/turfs — public list with search, filters, pagination and sorting. */
export const listTurfs: RequestHandler = async (req, res, next) => {
  try {
    const query = validateTurfListQuery(req.query as Record<string, unknown>);
    const result = await turfService.listTurfs(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/turfs/locations — popular cities for the landing page. */
export const getLocations: RequestHandler = async (req, res, next) => {
  try {
    const limitRaw = Number(req.query.limit);
    const limit = Number.isInteger(limitRaw) && limitRaw > 0 && limitRaw <= 20 ? limitRaw : 8;
    const locations = await turfService.listPopularLocations(limit);
    res.status(200).json({ success: true, data: { locations } });
  } catch (error) {
    next(error);
  }
};

/** GET /api/turfs/:id — public turf detail with images (active turfs only). */
export const getTurf: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "turf id");
    const turf = await turfService.getTurfForPublic(id);
    res.status(200).json({ success: true, data: { turf } });
  } catch (error) {
    next(error);
  }
};
