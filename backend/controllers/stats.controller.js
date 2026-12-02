import { StatsModel } from "../models/stats.model.js";

export const getOverview = async (req, res) => {
  const o = await StatsModel.overview();
  res.json({
    stats: { liveJobs: o.liveJobs, vacancies: o.vacancies, companies: o.companyCount },
    categories: o.byCategory.map((c) => ({ name: c.category, count: c._count._all })),
    companies: o.companies.map((c) => ({
      id: c.id,
      name: c.name,
      industry: c.industry,
      location: c.location,
      openJobs: c._count.jobs,
    })),
  });
};