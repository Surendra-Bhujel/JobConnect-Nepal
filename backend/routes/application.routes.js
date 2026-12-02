// backend/routes/application.routes.js
import express from "express";
import {
  apply,
  myApplications,
  checkApplied,
  listForJob,
  updateStatus,
} from "../controllers/application.controller.js";

const router = express.Router();

router.post("/", apply);
router.get("/me", myApplications);
router.get("/check/:jobId", checkApplied);
router.get("/job/:jobId", listForJob);
router.patch("/:id/status", updateStatus);

export default router;