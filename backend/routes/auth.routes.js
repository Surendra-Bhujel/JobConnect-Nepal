import { Router } from "express";
import { register, me } from "../controllers/auth.controller.js";
import { verifyToken, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/register", verifyToken, register);
router.get("/me", authenticate, me);

export default router;