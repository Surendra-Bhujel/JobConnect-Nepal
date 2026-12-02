import { prisma } from "../config/prisma.js";

const liveWhere = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return { status: "PUBLISHED", OR: [{ deadline: null }, { deadline: { gte: today } }] };
};

export const StatsModel = {
  overview: async () => {
    const live = liveWhere();
    const [liveJobs, vacancies, companyCount, byCategory, companies] = await Promise.all([
      prisma.job.count({ where: live }),
      prisma.job.aggregate({ where: live, _sum: { vacancies: true } }),
      prisma.company.count({ where: { jobs: { some: live } } }),
      prisma.job.groupBy({ by: ["category"], where: live, _count: { _all: true } }),
      prisma.company.findMany({
        where: { jobs: { some: live } },
        select: {
          id: true,
          name: true,
          industry: true,
          location: true,
          _count: { select: { jobs: { where: live } } },
        },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
    return { liveJobs, vacancies: vacancies._sum.vacancies ?? 0, companyCount, byCategory, companies };
  },
};