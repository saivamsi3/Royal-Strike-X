/** Dashboard rules: assembles the aggregated metrics for /admin. */ 
import * as dashboardRepository from "../database/dashboard.repository";
import type { AdminDashboard } from "../database/dashboard.repository";

/** Read-only admin metrics. */
export function getMetrics(): Promise<AdminDashboard> {
  return dashboardRepository.getDashboardMetrics();
}
