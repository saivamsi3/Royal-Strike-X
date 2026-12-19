/** The whole API in one view: security middleware (helmet, CORS, rate limit) and every route mount point. */ 
import { existsSync } from "node:fs";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import turfRoutes from "./routes/turf.routes";
import adminTurfRoutes from "./routes/admin-turf.routes";
import turfSlotRoutes from "./routes/turf-slot.routes";
import adminTurfSlotRoutes from "./routes/admin-turf-slot.routes";
import bookingRoutes from "./routes/booking.routes";
import adminBookingRoutes from "./routes/admin-booking.routes";
import productRoutes from "./routes/product.routes";
import adminProductRoutes from "./routes/admin-product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import adminOrderRoutes from "./routes/admin-order.routes";
import adminDashboardRoutes from "./routes/admin-dashboard.routes";
import adminUserRoutes from "./routes/admin-user.routes";
import adminCouponRoutes from "./routes/admin-coupon.routes";
import couponRoutes from "./routes/coupon.routes";
import paymentRoutes from "./routes/payment.routes";
import reviewRoutes from "./routes/review.routes";
import adminReportRoutes from "./routes/admin-report.routes";
import { errorHandler } from "./middleware/error-handler";
import { env } from "./config/env";
import { uploadsDir, ensureUploadsDir } from "./utils/upload";

ensureUploadsDir();

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: "1mb" }));
// Rate limiting: generous in development (browsing fires many API calls),
// strict in production. Uses trust proxy so it works behind hosting proxies.
app.set("trust proxy", 1);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.nodeEnv === "production" ? 200 : 2000,
    message: { success: false, message: "Too many requests, please try again later." },
  })
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ROYAL STRIKE-X API"
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/turfs", turfRoutes);
app.use("/api/admin/turfs", adminTurfRoutes);
app.use("/api/turfs", turfSlotRoutes);
app.use("/api/admin/turfs", adminTurfSlotRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin/bookings", adminBookingRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/coupons", adminCouponRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin/reports", adminReportRoutes);

// Serves uploaded images. The directory is created at startup; a rebuild of
// src/ or dist/ never touches these user files.
if (!existsSync(uploadsDir)) {
  ensureUploadsDir();
}
app.use("/uploads", express.static(uploadsDir));

// Unknown routes get the standard JSON error shape instead of an HTML error.
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use(errorHandler);

export default app;
