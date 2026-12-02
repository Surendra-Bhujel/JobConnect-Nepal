import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import { authenticate, requireRole } from "./middleware/auth.js";
import companyRoutes from "./routes/company.routes.js";
import jobRoutes from "./routes/job.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import applicationRoutes from "./routes/application.routes.js";


const app = express();

//Restrict CORS in production, allow all in dev
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.FRONTEND_URL
        : true,
    credentials: true,
  })
);
app.use(express.json());

// Test routes
app.get("/", (req, res) => {
  res.send("JobConnect API is running");
});

// Only expose test routes outside production
if (process.env.NODE_ENV !== "production") {
  app.get("/api/employer-test", authenticate, requireRole("EMPLOYER"), (req, res) => {
    res.json({ message: `Hello employer ${req.user.name}` });
  });

  app.get("/api/db-test", async (req, res, next) => {
    try {
      const userCount = await prisma.user.count();
      res.json({ message: "Prisma connected", userCount });
    } catch (error) {
      next(error);
    }
  });
}

app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/applications", applicationRoutes);

//  404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler (must be last, 4 args)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

//  Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));