/** Admin sales-report handler: revenue, paid orders, averages, monthly bars, top products, coupon performance. */ 
import { RequestHandler } from "express";
import { getAdminReports } from "../database/dashboard.repository";

/** GET /api/admin/reports — sales analytics (read-only SQL aggregates). */
export const reports: RequestHandler = async (_req, res, next) => {
  try {
    const data = await getAdminReports();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
