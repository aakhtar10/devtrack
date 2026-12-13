import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./config/swagger.js";
import { authRouter } from "./routes/auth.routes.js";
import { organizationRouter } from "./routes/organization.routes.js";
import { invitationRouter } from "./routes/membership.routes.js";
import { env } from "./config/env.js";
import {
  notFound,
  errorHandler,
} from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import { AppError } from "./utils/app-error.js";
export const app = express();

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin:[ env.CLIENT_URL,"http://localhost:5173", "https://devtrack-beryl.vercel.app/api"
],
    credentials: true,
  })
);

app.use(cookieParser());

// Request body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  const safeMethod = ["GET", "HEAD", "OPTIONS"].includes(
    req.method
  );

  if (
    !safeMethod &&
    req.cookies?.devtrack_session &&
    !req.get("authorization") &&
    req.get("X-DevTrack-CSRF") !== "1"
  ) {
    return next(new AppError("Invalid request origin", 403));
  }

  next();
});

// Health-check endpoint
app.get("/api/health", (_req, res) => {
  const isDatabaseConnected =
    mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: isDatabaseConnected
      ? "DevTrack API is running"
      : "Database is unavailable",
    data: {
      database: isDatabaseConnected
        ? "connected"
        : "disconnected",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

// OpenAPI specification
app.get("/api/docs.json", (_req, res) => {
  res.json(swaggerDocument);
});

// Swagger UI
app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    customSiteTitle: "DevTrack API Documentation",
  })
);

// Future API routes will be registered here
// Authentication routes
app.use("/api/auth", authRouter);
app.use("/api/organizations", organizationRouter);
app.use("/api/invitations", invitationRouter);
// Error-handling middleware
app.use(notFound);
app.use(errorHandler);