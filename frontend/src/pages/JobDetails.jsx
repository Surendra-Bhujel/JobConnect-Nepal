import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiMapPin, FiClock, FiUsers, FiBriefcase, FiArrowLeft, FiSend, FiAlertCircle,
} from "react-icons/fi";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { JOB_TYPES, WORK_MODES } from "../constants";
import { formatSalary, formatDate, fieldClass } from "../utils/format";
import StatusBadge from "../components/StatusBadge";

export default function JobDetail() {
  const { id } = useParams();
  const { dbUser } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [application, setApplication] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .catch((err) =>
        setError(err.response?.status === 404 ? "This job is no longer available." : "Could not load the job.")
      );
  }, [id]);

  useEffect(() => {
    if (dbUser?.role !== "SEEKER") return;
    api
      .get(`/applications/check/${id}`)
      .then(({ data }) => setApplication(data.application))
      .catch(() => {});
  }, [id, dbUser?.role]);

  const submitApplication = async (e) => {
    e.preventDefault();
    setApplyError("");
    setBusy(true);
    try {
      const { data } = await api.post("/applications", { jobId: id, coverLetter });
      setApplication(data.application);
      setShowForm(false);
    } catch (err) {
      setApplyError(err.response?.data?.message || "Could not submit your application.");
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="rounded-xl bg-white p-10 text-center text-gray-600">{error}</p>;
  if (!job) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <Link to="/jobs" className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
        <FiArrowLeft /> Back to jobs
      </Link>

      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
              <p className="mt-1 text-gray-600">{job.company.name}</p>
            </div>

            {!dbUser && (
              <Link to="/login" className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                Login to apply
              </Link>
            )}

            {dbUser?.role === "SEEKER" &&
              (application ? (
                <div className="text-right">
                  <p className="mb-1 text-xs text-gray-400">Applied on {formatDate(application.appliedAt)}</p>
                  <StatusBadge status={application.status} />
                </div>
              ) : (
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <FiSend /> Apply now
                </button>
              ))}
          </div>

          {showForm && !application && (
            <form onSubmit={submitApplication} className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
              <h2 className="font-semibold text-gray-900">Apply for this job</h2>
              {applyError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  <FiAlertCircle className="mt-0.5 shrink-0" /> {applyError}
                </div>
              )}
              <label className="mb-1.5 mt-4 block text-sm font-medium text-gray-700">Cover letter (optional)</label>
              <textarea
                rows={5}
                maxLength={3000}
                className={fieldClass}
                placeholder="Tell the employer why you are a good fit..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
              <div className="mt-4 flex gap-3">
                <button
                  disabled={busy}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {busy ? "Submitting..." : "Submit application"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
            <span className="flex items-center gap-1.5"><FiMapPin /> {job.location} · {WORK_MODES[job.workMode]}</span>
            <span className="flex items-center gap-1.5"><FiBriefcase /> {JOB_TYPES[job.jobType]}</span>
            <span className="flex items-center gap-1.5"><FiUsers /> {job.vacancies} vacancy</span>
            {job.deadline && (
              <span className="flex items-center gap-1.5"><FiClock /> Apply before {formatDate(job.deadline)}</span>
            )}
          </div>

          <p className="mt-4 text-lg font-semibold text-gray-900">{formatSalary(job.salaryMin, job.salaryMax)}</p>

          {job.skills.length > 0 && (
            <div className="mt-5">
              <h2 className="mb-2 text-sm font-semibold text-gray-700">Skills required</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <span key={s} className="rounded-lg bg-blue-50 px-3 py-1 text-sm text-blue-700">{s}</span>
                ))}
              </div>
            </div>
          )}

          <h2 className="mb-2 mt-8 text-lg font-semibold text-gray-900">Job description</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{job.description}</p>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900">About the company</h2>
          <p className="mt-2 text-sm font-medium text-gray-800">{job.company.name}</p>
          {job.company.industry && <p className="text-sm text-gray-500">{job.company.industry}</p>}
          {job.company.location && <p className="text-sm text-gray-500">{job.company.location}</p>}
          {job.company.website && (
            <a href={job.company.website} target="_blank" rel="noreferrer" className="mt-2 block text-sm text-blue-600 hover:underline">
              Visit website
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}