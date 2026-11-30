import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test routes
app.get("/", (req, res) => {
  res.send("JobConnect API is running");
});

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