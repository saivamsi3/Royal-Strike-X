/**
 * Public turf catalog — mounted at /api/turfs (no auth).
 * Listing with search/city/price filters + sorting/pagination, popular
 * locations and turf detail (images, facilities, coordinates, rating).
 * Admin CRUD lives at /api/admin/turfs.
 */
import { Router } from "express";
import * as turfController from "../controllers/turf.controller";

const router = Router();

// Specific routes must be registered before /:id so "locations" is not
// captured as an id.
router.get("/", turfController.listTurfs);
router.get("/locations", turfController.getLocations);
router.get("/:id", turfController.getTurf);

export default router;
