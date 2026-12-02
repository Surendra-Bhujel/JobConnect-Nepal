import { prisma } from "../config/prisma.js";

export const UserModel = {
  findByFirebaseUid: (firebaseUid) =>
    prisma.user.findUnique({
      where: { firebaseUid },
      //Ensure we only return safe fields
      select: {
        id: true,
        firebaseUid: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
      },
    }),

  create: (data) => prisma.user.create({ data }),
};