import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiMapPin, FiCalendar, FiSearch } from "react-icons/fi";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import { JOB_TYPES } from "../constants";
import { formatDate } from "../utils/format";

const steps = ["Applied", "Shortlisted", "Hired"];
const stepIndex = { PENDING: 0, SHORTLISTED: 1, HIRED: 2, REJECTED: 0 };

function Tracker({ status }) {
  const rejected = status === "REJECTED";
  const current = stepIndex[status];
  return (
    <div className="mt-4 flex items-center">
      {steps.map((label, i) => {
        const done = !rejected && i <= current;
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  rejected && i === 0 ? "bg-red-500 text-white" : done ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                {i + 1}
              </span>
              <span className="mt-1 text-[11px] text-gray-500">{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`mx-2 mb-4 h-0.5 flex-1 ${!rejected && i < current ? "bg-blue-600" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/applications/mine")
      .then(({ data }) => setApplications(data.applications))
      .catch(() => setError("Could not load your applications."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">My applications</h1>
      <p className="mt-1 text-sm text-gray-500">Follow every application from start to finish.</p>

      {error && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {!error && applications.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-12 text-center shadow-sm">
          <p className="text-gray-600">You haven't applied to any jobs yet.</p>
          <Link to="/jobs" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            <FiSearch /> Browse jobs
          </Link>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {applications.map((a) => (
          <div key={a.id} className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link to={`/jobs/${a.job.id}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                  {a.job.title}
                </Link>
                <p className="text-sm text-gray-500">{a.job.company.name}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500">
              <span className="flex items-center gap-1.5"><FiMapPin size={14} /> {a.job.location}</span>
              <span>{JOB_TYPES[a.job.jobType]}</span>
              <span className="flex items-center gap-1.5"><FiCalendar size={14} /> Applied {formatDate(a.appliedAt)}</span>
            </div>

            <Tracker status={a.status} />
          </div>
        ))}
      </div>
    </div>
  );
}