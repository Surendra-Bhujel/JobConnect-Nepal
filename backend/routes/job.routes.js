import { Router } from "express";
import { listJobs, getJob, myJobs, createJob, updateJob, deleteJob } from "../controllers/job.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
const employer = [authenticate, requireRole("EMPLOYER")];

router.get("/", listJobs);
router.get("/mine", ...employer, myJobs);
router.get("/:id", getJob);
router.post("/", ...employer, createJob);
router.put("/:id", ...employer, updateJob);
router.delete("/:id", ...employer, deleteJob);

export default router;