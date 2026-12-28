import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import helmet from "helmet";
import { apiLimiter } from "./middleware/rateLimit.js";
import { clerkMiddleware } from "@clerk/express";
import router from "./routes/auth.routes.js";
import { sendSuccess } from "./utils/response.js";
import { notFound } from "./middleware/notfound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import budgetRoutes from "./routes/budget.routes.js";
import expenseRoutes from "./routes/expense.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

const app = express();

const allowedOrigins = env.CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

// 1. Request logging -> Logs every request (including rejected ones by middleware)
if (env.NODE_ENV !== "test") {
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
}

// 2. Security related reponse headers
app.use(helmet());

// 3. Cross-origin access for the React frontend
app.use(
  cors({
    origin(origin, callback) {
      // Postman, curl, and server to server requests have no Origin header.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Requests still runs, but the browser will block the response because no Access-Control-Allow-Origin header is returned
      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    optionsSuccessStatus: 204,
  }),
);

// Rate Limiting -> placed after CORS so 429 responses included
app.use("/api", apiLimiter);

// 5. Parse JSON request
app.use(express.json({ limit: "10kb" }));

// 6. Public health-check route i.e. available without authentication for website working condition checkup
app.get("/api/health", (req, res) => {
  return sendSuccess(res, {
    message: "Budget Tracker API is running",
    data: {
      environment: env.NODE_ENV,
      uptime: Math.floor(process.uptime()),
    },
  });
});

// 7. Clerk verification session tokens
app.use("/api/v1", clerkMiddleware());

// 8. Protected routes
app.use("/api/v1/auth", router);
app.use("/api/v1/budgets", budgetRoutes);
app.use("/api/v1/expenses", expenseRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/notifications", notificationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
