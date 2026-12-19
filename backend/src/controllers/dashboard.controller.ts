/** Admin dashboard handler: one aggregated snapshot of the whole business. */ 
import { RequestHandler } from "express";
import * as dashboardService from "../services/dashboard.service";

/** GET /api/admin/dashboard — counts, revenue trend, reports and recent activity. */
export const getDashboard: RequestHandler = async (req, res, next) => {
  try {
    const dashboard = await dashboardService.getMetrics();
    res.status(200).json({ success: true, data: { dashboard } });
  } catch (error) {
    next(error);
  }
};
