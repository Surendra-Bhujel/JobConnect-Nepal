import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { formatDate } from "../utils/format";

const statusStyle = {
  PUBLISHED: "bg-green-50 text-green-700",
  DRAFT: "bg-gray-100 text-gray-600",
  CLOSED: "bg-red-50 text-red-700",
};

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    api.get("/jobs/mine")
      .then(({ data }) => setJobs(data.jobs))
      .catch(() => setError("Could not load your jobs."))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/jobs/${id}`, { status });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this job permanently?")) return;
    try {
      await api.delete(`/jobs/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed.");
    }
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My jobs</h1>
        <Link to="/post-job" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          + Post job
        </Link>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {jobs.length === 0 && (
        <div className="rounded-2xl bg-white p-10 text-center text-gray-500">You haven't posted any jobs yet.</div>
      )}

      <div className="space-y-3">
        {jobs.map((job) => (
          <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-gray-900">{job.title}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle[job.status]}`}>{job.status}</span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {job.location} · Posted {formatDate(job.createdAt)} · {job._count.applications} applicant(s)
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm">
              {job.status === "PUBLISHED" && (
                <Link to={`/jobs/${job.id}`} className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50">View</Link>
              )}
              {job.status !== "PUBLISHED" && (
                <button onClick={() => setStatus(job.id, "PUBLISHED")} className="rounded-lg border border-green-300 px-3 py-1.5 text-green-700 hover:bg-green-50">Publish</button>
              )}
              {job.status === "PUBLISHED" && (
                <button onClick={() => setStatus(job.id, "CLOSED")} className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50">Close</button>
              )}
              <button onClick={() => remove(job.id)} className="rounded-lg border border-red-300 px-3 py-1.5 text-red-600 hover:bg-red-50">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}