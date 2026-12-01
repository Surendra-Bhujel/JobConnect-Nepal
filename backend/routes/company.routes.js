import { Router } from "express";
import { getMyCompany, saveMyCompany } from "../controllers/company.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
router.get("/me", authenticate, requireRole("EMPLOYER"), getMyCompany);
router.put("/me", authenticate, requireRole("EMPLOYER"), saveMyCompany);
export default router;