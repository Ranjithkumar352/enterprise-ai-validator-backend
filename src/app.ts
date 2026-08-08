import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import uploadRoutes from "./routes/upload.routes";
import datasetRoutes from "./routes/dataset.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import analyticsRoutes from "./routes/analytics.routes";
import reportRoutes from "./routes/report.routes";
import cleaningRoutes from "./routes/cleaning.routes";
const app = express();

// CORS Configuration
app.use(
  cors({
    origin: "https://enterprise-ai-validator-frontend.vercel.app",
    credentials: true,
  })
);
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// Security Middleware
app.use(helmet());

// Logger
app.use(morgan("dev"));

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/datasets", datasetRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use(
  "/api/reports",
  reportRoutes
);
app.use(
  "/api/cleaning",
  cleaningRoutes
);
// Health Check
app.get("/api/health", (_, res) => {
  res.status(200).json({
    success: true,
    message: "Enterprise AI Validator API Running 🚀",
  });
});

export default app;