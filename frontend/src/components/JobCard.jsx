import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMapPin, FiUsers, FiCalendar, FiClock, FiArrowRight } from "react-icons/fi";
import { JOB_TYPES, WORK_MODES } from "../constants";
import { formatSalary, formatDate } from "../utils/format";

const typeStyle = {
  FULL_TIME: "bg-blue-50 text-blue-700",
  PART_TIME: "bg-purple-50 text-purple-700",
  CONTRACT: "bg-amber-50 text-amber-700",
  INTERNSHIP: "bg-emerald-50 text-emerald-700",
};

export default function JobCard({ job }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Link
        to={`/jobs/${job.id}`}
        className="group block rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/5"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-bold text-white">
            {job.company.name.charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-gray-900 group-hover:text-blue-600">
                  {job.title}
                </h3>
                <p className="truncate text-sm text-gray-500">{job.company.name}</p>
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${typeStyle[job.jobType]}`}>
                {JOB_TYPES[job.jobType]}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <FiMapPin size={14} className="text-gray-400" />
                {job.location} · {WORK_MODES[job.workMode]}
              </span>
              <span className="flex items-center gap-1.5 font-medium text-gray-700">
                {formatSalary(job.salaryMin, job.salaryMax)}
              </span>
              <span className="flex items-center gap-1.5">
                <FiUsers size={14} className="text-gray-400" />
                {job.vacancies} vacanc{job.vacancies === 1 ? "y" : "ies"}
              </span>
            </div>

            {job.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {job.skills.slice(0, 5).map((s) => (
                  <span key={s} className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                    {s}
                  </span>
                ))}
                {job.skills.length > 5 && (
                  <span className="px-1 py-1 text-xs text-gray-400">+{job.skills.length - 5} more</span>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-400">
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1">
                  <FiClock size={12} /> Posted {formatDate(job.createdAt)}
                </span>
                {job.deadline && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <FiCalendar size={12} /> Apply before {formatDate(job.deadline)}
                  </span>
                )}
              </span>
              <span className="flex items-center gap-1 font-medium text-blue-600">
                View details <FiArrowRight size={14} className="transition group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}