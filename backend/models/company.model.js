
import { prisma } from "../config/prisma.js";

export const CATEGORIES = [
  "IT & Software",
  "Banking & Finance",
  "Sales & Marketing",
  "Education",
  "Healthcare",
  "Engineering",
  "Hospitality",
  "Other",
];

export const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
];

export const WORK_MODES = ["ONSITE", "REMOTE", "HYBRID"];

export const CompanyModel = {
  findByEmployerId: (employerId) =>
    prisma.company.findUnique({
      where: { employerId },
    }),

  upsert: (employerId, data) =>
    prisma.company.upsert({
      where: { employerId },
      update: data,
      create: {
        ...data,
        employerId,
      },
    }),
};