import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import { authenticate, requireRole } from "./middleware/auth.js";
import companyRoutes from "./routes/company.routes.js";
import jobRoutes from "./routes/job.routes.js";


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test routes
app.get("/", (req, res) => {
  res.send("JobConnect API is running");
});

app.get("/api/employer-test", authenticate, requireRole("EMPLOYER"), (req, res) => {
  res.json({ message: `Hello employer ${req.user.name}` });
});

app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);

app.get("/api/db-test", async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    res.json({ message: "Prisma connected", userCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error", error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});