import { z } from "zod";
import { UserModel } from "../models/user.model.js";

const registerSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["SEEKER", "EMPLOYER"]), // ADMIN can never be chosen by the client
  phone: z.string().optional(),
});

export const register = async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", errors: parsed.error.issues });
  }

  const { uid, email, name: firebaseName } = req.firebase;

  const existing = await UserModel.findByFirebaseUid(uid);
  if (existing) return res.status(409).json({ message: "User already registered" });

  const name = parsed.data.name || firebaseName;
  if (!name) return res.status(400).json({ message: "Name is required" });

  const user = await UserModel.create({
    firebaseUid: uid,
    email,
    name,
    role: parsed.data.role,
    phone: parsed.data.phone,
  });

  res.status(201).json({ user });
};

export const me = (req, res) => {
  res.json({ user: req.user });
};