import { prisma } from "../config/prisma.js";

export const UserModel = {
  findByFirebaseUid: (firebaseUid) =>
    prisma.user.findUnique({ where: { firebaseUid } }),

  create: ({ firebaseUid, email, name, role, phone }) =>
    prisma.user.create({
      data: {
        firebaseUid,
        email,
        name,
        role,
        phone,
        // every new user starts on the FREE plan
        subscriptions: { create: { plan: "FREE" } },
        // seekers get an empty profile to fill in later
        ...(role === "SEEKER" && { seekerProfile: { create: {} } }),
      },
      include: { subscriptions: true },
    }),
};