import { prisma } from "../config/prisma.js";

const jobInclude = {
  company: {
    select: { id: true, employerId: true, name: true, logoUrl: true, location: true, industry: true, website: true },
  },
  skills: { include: { skill: true } },
};

const skillLink = (name) => ({
  skill: { connectOrCreate: { where: { name }, create: { name } } },
});

// Turns DB shape into a clean API shape (skills as plain names, no employerId)
export const formatJob = (job) => {
  if (!job) return job;
  const { employerId, ...company } = job.company || {};
  return { ...job, company, skills: job.skills.map((s) => s.skill.name) };
};

export const JobModel = {
  list: async ({ q, category, location, jobType, workMode, page, limit }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const where = {
      status: "PUBLISHED",
      AND: [
        { OR: [{ deadline: null }, { deadline: { gte: today } }] },
        ...(q
          ? [{
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { company: { name: { contains: q, mode: "insensitive" } } },
              ],
            }]
          : []),
      ],
      ...(category && { category }),
      ...(location && { location: { contains: location, mode: "insensitive" } }),
      ...(jobType && { jobType }),
      ...(workMode && { workMode }),
    };

    const [jobs, total] = await prisma.$transaction([
      prisma.job.findMany({
        where,
        include: jobInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.job.count({ where }),
    ]);
    return { jobs, total };
  },

  findById: (id) => prisma.job.findUnique({ where: { id }, include: jobInclude }),

  findByCompany: (companyId) =>
    prisma.job.findMany({
      where: { companyId },
      include: { ...jobInclude, _count: { select: { applications: true } } },
      orderBy: { createdAt: "desc" },
    }),

  create: (companyId, { skills = [], ...data }) =>
    prisma.job.create({
      data: { ...data, companyId, skills: { create: skills.map(skillLink) } },
      include: jobInclude,
    }),

  update: (id, { skills, ...data }) =>
    prisma.job.update({
      where: { id },
      data: {
        ...data,
        ...(skills && { skills: { deleteMany: {}, create: skills.map(skillLink) } }),
      },
      include: jobInclude,
    }),

  remove: (id) => prisma.job.delete({ where: { id } }),
};