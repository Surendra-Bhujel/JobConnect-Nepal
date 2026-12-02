import { firebaseAuth } from "../config/firebase.js";
import { UserModel } from "../models/user.model.js";

// Checks the Firebase token only (used for /register, since the user isn't in our DB yet)
export const verifyToken = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    req.firebase = await firebaseAuth.verifyIdToken(header.split(" ")[1]);
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Checks the token AND loads the user from PostgreSQL
export const authenticate = (req, res, next) => {
  verifyToken(req, res, async () => {
    // ✅ FIX: Added try/catch so DB errors don't hang the request
    try {
      const user = await UserModel.findByFirebaseUid(req.firebase.uid);
      if (!user) {
        return res.status(404).json({
          message: "User not registered. Call /api/auth/register first.",
        });
      }
      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  });
};

// Usage: requireRole("EMPLOYER", "ADMIN")
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You do not have permission" });
  }
  next();
};