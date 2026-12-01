import { z } from "zod";
import { CompanyModel } from "../models/company.model.js";

const text = z.string().trim().max(2000).optional().transform((v) => v || null);

const companySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: text,
  industry: text,
  location: text,
  website: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^https?:\/\//.test(v), "Website must start with http:// or https://")
    .transform((v) => v || null),
});

export const getMyCompany = async (req, res) => {
  const company = await CompanyModel.findByEmployerId(req.user.id);
  res.json({ company }); // company is null if not created yet
};

export const saveMyCompany = async (req, res) => {
  const parsed = companySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0].message, errors: parsed.error.issues });
  }
  const company = await CompanyModel.upsert(req.user.id, parsed.data);
  res.json({ company });
};