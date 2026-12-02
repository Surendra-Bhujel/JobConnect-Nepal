import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { CATEGORIES, JOB_TYPES, WORK_MODES } from "../constants";
import { fieldClass } from "../utils/format";

const initial = {
  title: "", category: CATEGORIES[0], jobType: "FULL_TIME", workMode: "ONSITE", location: "",
  salaryMin: "", salaryMax: "", vacancies: 1, deadline: "", skills: "", description: "",
};

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [hasCompany, setHasCompany] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const intent = useRef("PUBLISHED");

  useEffect(() => {
    api.get("/companies/me").then(({ data }) => setHasCompany(!!data.company));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      location: form.location,
      jobType: form.jobType,
      workMode: form.workMode,
      status: intent.current,
      vacancies: Number(form.vacancies) || 1,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      ...(form.salaryMin && { salaryMin: Number(form.salaryMin) }),
      ...(form.salaryMax && { salaryMax: Number(form.salaryMax) }),
      ...(form.deadline && { deadline: form.deadline }),
    };
    try {
      await api.post("/jobs", payload);
      navigate("/my-jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the job.");
    } finally {
      setBusy(false);
    }
  };

  if (hasCompany === null) return <p className="text-gray-500">Loading...</p>;

  if (!hasCompany) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-700">Create your company profile before posting a job.</p>
        <Link to="/company" className="mt-4 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
          Create company profile
        </Link>
      </div>
    );
  }

  const label = "mb-1.5 block text-sm font-medium text-gray-700";
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-gray-900">Post a job</h1>

      {error && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className={label}>Job title *</label>
          <input name="title" className={fieldClass} value={form.title} onChange={handleChange} minLength={3} required />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Category *</label>
            <select name="category" className={fieldClass} value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={label}>Job type *</label>
            <select name="jobType" className={fieldClass} value={form.jobType} onChange={handleChange}>
              {Object.entries(JOB_TYPES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={label}>Work mode *</label>
            <select name="workMode" className={fieldClass} value={form.workMode} onChange={handleChange}>
              {Object.entries(WORK_MODES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Location *</label>
            <input name="location" className={fieldClass} value={form.location} onChange={handleChange} placeholder="e.g. Kathmandu" required />
          </div>
          <div>
            <label className={label}>Application deadline</label>
            <input name="deadline" type="date" min={today} className={fieldClass} value={form.deadline} onChange={handleChange} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Min salary (NPR)</label>
            <input name="salaryMin" type="number" min="0" className={fieldClass} value={form.salaryMin} onChange={handleChange} />
          </div>
          <div>
            <label className={label}>Max salary (NPR)</label>
            <input name="salaryMax" type="number" min="0" className={fieldClass} value={form.salaryMax} onChange={handleChange} />
          </div>
          <div>
            <label className={label}>Vacancies</label>
            <input name="vacancies" type="number" min="1" className={fieldClass} value={form.vacancies} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className={label}>Skills (separate with commas)</label>
          <input name="skills" className={fieldClass} value={form.skills} onChange={handleChange} placeholder="React, Node.js, PostgreSQL" />
        </div>

        <div>
          <label className={label}>Job description *</label>
          <textarea name="description" rows={8} className={fieldClass} value={form.description} onChange={handleChange} minLength={20} required />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button disabled={busy} onClick={() => (intent.current = "PUBLISHED")}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {busy ? "Saving..." : "Publish job"}
          </button>
          <button disabled={busy} onClick={() => (intent.current = "DRAFT")}
            className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60">
            Save as draft
          </button>
        </div>
      </form>
    </div>
  );
}