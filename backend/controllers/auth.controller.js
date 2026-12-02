import { z } from "zod";
import { UserModel } from "../models/user.model.js";

const registerSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["SEEKER", "EMPLOYER"]), // ADMIN can never be chosen by the client
  phone: z.string().optional(),
});

export const register = async (req, res, next) => {
  //  Wrapped entire body in try/catch, added next
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ message: "Invalid input", errors: parsed.error.issues });
    }

    const { uid, email, name: firebaseName } = req.firebase;

    //  Fast-path check (optimization). The UNIQUE constraint in DB is the real guard.
    const existing = await UserModel.findByFirebaseUid(uid);
    if (existing) {
      return res.status(409).json({ message: "User already registered" });
    }

    const name = parsed.data.name || firebaseName;
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const user = await UserModel.create({
      firebaseUid: uid,
      email,
      name,
      role: parsed.data.role,
      phone: parsed.data.phone,
    });

    return res.status(201).json({ user });
  } catch (err) {
    //  Handle race condition — unique violation means user was created concurrently
    if (err.code === "P2002" || err.code === "23505") {
      return res.status(409).json({ message: "User already registered" });
    }
    next(err);
  }
};

export const me = (req, res) => {
  res.json({ user: req.user });
};