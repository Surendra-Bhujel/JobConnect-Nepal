import { prisma } from "../config/prisma.js";

export const ApplicationModel = {
  create: (data) => prisma.application.create({ data }),

  findOne: (jobId, seekerId) =>
    prisma.application.findUnique({ where: { jobId_seekerId: { jobId, seekerId } } }),

  findById: (id) =>
    prisma.application.findUnique({
      where: { id },
      include: { job: { include: { company: true } } },
    }),

  findBySeeker: (seekerId) =>
    prisma.application.findMany({
      where: { seekerId },
      orderBy: { appliedAt: "desc" },
      include: {
        job: {
          select: {
            id: true, title: true, location: true, jobType: true, status: true,
            company: { select: { name: true } },
          },
        },
      },
    }),

  findByJob: (jobId) =>
    prisma.application.findMany({
      where: { jobId },
      orderBy: { appliedAt: "desc" },
      include: {
        seeker: {
          select: {
            id: true, name: true, email: true, phone: true,
            seekerProfile: {
              select: {
                headline: true, targetRole: true, location: true, experienceYears: true,
                skills: { include: { skill: true } },
              },
            },
          },
        },
      },
    }),

  updateStatus: (id, status) => prisma.application.update({ where: { id }, data: { status } }),
};