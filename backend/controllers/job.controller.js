import { z } from "zod";
import { JobModel, formatJob } from "../models/job.model.js";
import { CompanyModel } from "../models/company.model.js";
import { CATEGORIES, JOB_TYPES, WORK_MODES } from "../config/constants.js";

const jobBase = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20, "Description must be at least 20 characters"),
  category: z.enum(CATEGORIES),
  location: z.string().trim().min(2),
  jobType: z.enum(JOB_TYPES),
  workMode: z.enum(WORK_MODES),
  salaryMin: z.coerce.number().int().min(0).optional(),
  salaryMax: z.coerce.number().int().min(0).optional(),
  vacancies: z.coerce.number().int().min(1).optional(),
  deadline: z.coerce.date().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED"]),
  skills: z.array(z.string().trim().min(1).max(40)).max(15),
});

const createSchema = jobBase.partial({ workMode: true, salaryMin: true, salaryMax: true, vacancies: true, deadline: true, skills: true, status: true });
const updateSchema = jobBase.partial();

const validate = (schema, body) => {
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.salaryMin != null && d.salaryMax != null && d.salaryMax < d.salaryMin) {
    return { error: "Maximum salary cannot be lower than minimum salary" };
  }
  if (d.skills) {
    // remove duplicates, ignoring upper/lower case
    const seen = new Set();
    d.skills = d.skills.filter((s) => !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
  }
  return { data: d };
};

// ---------- PUBLIC ----------
export const listJobs = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  const { q, location } = req.query;
  const category = CATEGORIES.includes(req.query.category) ? req.query.category : undefined;
  const jobType = JOB_TYPES.includes(req.query.jobType) ? req.query.jobType : undefined;
  const workMode = WORK_MODES.includes(req.query.workMode) ? req.query.workMode : undefined;

  const { jobs, total } = await JobModel.list({
    q: q?.toString().trim(), location: location?.toString().trim(), category, jobType, workMode, page, limit,
  });

  res.json({ jobs: jobs.map(formatJob), total, page, totalPages: Math.max(Math.ceil(total / limit), 1) });
};

export const getJob = async (req, res) => {
  const job = await JobModel.findById(req.params.id);
  if (!job || job.status !== "PUBLISHED") return res.status(404).json({ message: "Job not found" });
  res.json({ job: formatJob(job) });
};

// ---------- EMPLOYER ----------
export const myJobs = async (req, res) => {
  const company = await CompanyModel.findByEmployerId(req.user.id);
  if (!company) return res.json({ jobs: [] });
  const jobs = await JobModel.findByCompany(company.id);
  res.json({ jobs: jobs.map(formatJob) });
};

export const createJob = async (req, res) => {
  const company = await CompanyModel.findByEmployerId(req.user.id);
  if (!company) return res.status(400).json({ message: "Create your company profile before posting a job" });

  const { data, error } = validate(createSchema, req.body);
  if (error) return res.status(400).json({ message: error });

  const job = await JobModel.create(company.id, data);
  res.status(201).json({ job: formatJob(job) });
};

// loads a job and makes sure it belongs to the logged-in employer
const getOwnedJob = async (req, res) => {
  const job = await JobModel.findById(req.params.id);
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return null;
  }
  if (job.company.employerId !== req.user.id) {
    res.status(403).json({ message: "This is not your job posting" });
    return null;
  }
  return job;
};

export const updateJob = async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;

  const { data, error } = validate(updateSchema, req.body);
  if (error) return res.status(400).json({ message: error });

  const updated = await JobModel.update(job.id, data);
  res.json({ job: formatJob(updated) });
};

export const deleteJob = async (req, res) => {
  const job = await getOwnedJob(req, res);
  if (!job) return;
  await JobModel.remove(job.id);
  res.json({ message: "Job deleted" });
};