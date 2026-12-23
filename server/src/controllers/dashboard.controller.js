import * as dashboardService from "../services/dashboard.service.js";
import { sendSuccess } from "../utils/response.js";

export async function getDashboard(req, res) {
  const dashboard = await dashboardService.getDashboard(
    req.dbUser,
    req.validated.query,
  );

  return sendSuccess(res, {
    message: "Dashboard data fetched successfully",
    data: dashboard,
  });
}
