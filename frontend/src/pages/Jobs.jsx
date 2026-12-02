import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiSearch, FiMapPin, FiFilter, FiX, FiChevronLeft, FiChevronRight,
  FiLayers, FiClock, FiMonitor, FiAlertCircle,
} from "react-icons/fi";
import api from "../services/api";
import JobCard from "../components/JobCard";
import { CATEGORIES, JOB_TYPES, WORK_MODES } from "../constants";
import emptyImg from "../assets/images/empty-jobs.svg";

const emptyFilters = { q: "", location: "", category: "", jobType: "", workMode: "" };

const filterGroups = [
  { key: "category", title: "Category", icon: FiLayers, options: CATEGORIES.map((c) => [c, c]) },
  { key: "jobType", title: "Job type", icon: FiClock, options: Object.entries(JOB_TYPES) },
  { key: "workMode", title: "Work mode", icon: FiMonitor, options: Object.entries(WORK_MODES) },
];

const optionLabel = (key, value) => {
  if (key === "jobType") return JOB_TYPES[value];
  if (key === "workMode") return WORK_MODES[value];
  return value;
};

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex gap-4">
        <div className="h-12 w-12 rounded-xl bg-gray-200" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-1/2 rounded bg-gray-200" />
          <div className="h-3 w-1/3 rounded bg-gray-200" />
          <div className="h-3 w-3/4 rounded bg-gray-200" />
          <div className="flex gap-2">
            <div className="h-5 w-14 rounded bg-gray-200" />
            <div className="h-5 w-14 rounded bg-gray-200" />
            <div className="h-5 w-14 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Jobs() {
  // Read the starting values from the URL (set by the landing page search and category tiles)
  const [urlParams] = useSearchParams();
  const initial = {
    ...emptyFilters,
    q: urlParams.get("q") || "",
    location: urlParams.get("location") || "",
    category: urlParams.get("category") || "",
  };

  const [search, setSearch] = useState({ q: initial.q, location: initial.location });
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const params = Object.fromEntries(Object.entries({ ...filters, page }).filter(([, v]) => v));
  const requestKey = JSON.stringify(params);

  const [data, setData] = useState({ jobs: [], total: 0, totalPages: 1, page: 1 });
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState("");
  const loading = loadedKey !== requestKey; // true until the current search has loaded

  useEffect(() => {
    let ignore = false;
    api
      .get("/jobs", { params: JSON.parse(requestKey) })
      .then((res) => {
        if (ignore) return;
        setData(res.data);
        setError("");
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (ignore) return;
        setError("Could not load jobs. Is the server running?");
        setLoadedKey(requestKey);
      });
    return () => {
      ignore = true;
    };
  }, [requestKey]);

  const applySearch = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters({ ...filters, q: search.q.trim(), location: search.location.trim() });
  };

  const setFilter = (key, value) => {
    setPage(1);
    setFilters({ ...filters, [key]: filters[key] === value ? "" : value }); // click again to unselect
  };

  const removeFilter = (key) => {
    setPage(1);
    setFilters({ ...filters, [key]: "" });
    if (key === "q" || key === "location") setSearch({ ...search, [key]: "" });
  };

  const clearAll = () => {
    setSearch({ q: "", location: "" });
    setFilters(emptyFilters);
    setPage(1);
  };

  const goToPage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilters = Object.entries(filters).filter(([, v]) => v);
  const chipLabel = (key, value) => {
    if (key === "q") return `"${value}"`;
    if (key === "location") return `Location: ${value}`;
    return optionLabel(key, value);
  };

  const inputClass =
    "w-full rounded-xl bg-white py-3.5 pl-11 pr-4 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-300/60";

  return (
    <div>
      {/* Header + search */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-6 text-white sm:p-10">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-white/10" />

        <div className="relative">
          <h1 className="text-3xl font-bold">Find your next job</h1>
          <p className="mt-1 text-blue-100">Search and filter vacancies from employers across Nepal.</p>

          <form onSubmit={applySearch} className="mt-6 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
            <div className="relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className={inputClass}
                placeholder="Job title, skill or company"
                value={search.q}
                onChange={(e) => setSearch({ ...search, q: e.target.value })}
              />
            </div>
            <div className="relative">
              <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className={inputClass}
                placeholder="Location (e.g. Kathmandu)"
                value={search.location}
                onChange={(e) => setSearch({ ...search, location: e.target.value })}
              />
            </div>
            <button className="flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50">
              <FiSearch /> Search
            </button>
          </form>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[260px_1fr]">
        {/* Mobile filter toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 md:hidden"
        >
          <span className="flex items-center gap-2"><FiFilter /> Filters</span>
          {activeFilters.length > 0 && (
            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">{activeFilters.length}</span>
          )}
        </button>

        {/* Filters sidebar */}
        <aside className={`${showFilters ? "block" : "hidden"} h-fit space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:block md:order-none`}>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-gray-900">
              <FiFilter className="text-blue-600" /> Filters
            </h2>
            {activeFilters.length > 0 && (
              <button onClick={clearAll} className="text-xs font-medium text-blue-600 hover:underline">
                Clear all
              </button>
            )}
          </div>

          {filterGroups.map(({ key, title, icon: Icon, options }) => (
            <div key={key}>
              <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Icon size={15} className="text-gray-400" /> {title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {options.map(([value, text]) => {
                  const active = filters[key] === value;
                  return (
                    <button
                      key={value}
                      onClick={() => setFilter(key, value)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-gray-200 bg-gray-50 text-gray-600 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      {text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Results */}
        <section className="min-w-0 md:col-start-2 md:row-start-1">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-gray-500">
              {loading ? "Searching..." : (
                <>
                  <span className="font-semibold text-gray-900">{data.total}</span> job{data.total === 1 ? "" : "s"} found
                </>
              )}
            </p>

            {activeFilters.map(([key, value]) => (
              <button
                key={key}
                onClick={() => removeFilter(key)}
                className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
              >
                {chipLabel(key, value)} <FiX size={12} />
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle /> {error}
            </div>
          )}

          {loading && !error && (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((n) => <JobSkeleton key={n} />)}
            </div>
          )}

          {!loading && !error && data.jobs.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
              <img src={emptyImg} alt="No jobs found" className="mx-auto h-40" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">No jobs match your search</h3>
              <p className="mt-1 text-sm text-gray-500">Try different keywords or remove some filters.</p>
              <button onClick={clearAll} className="mt-5 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Clear all filters
              </button>
            </div>
          )}

          {!loading && !error && data.jobs.length > 0 && (
            <div className="space-y-4">
              {data.jobs.map((job, i) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <JobCard job={job} />
                </motion.div>
              ))}
            </div>
          )}

          {!loading && data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                className="flex items-center gap-1 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft /> Previous
              </button>
              <span className="text-sm text-gray-600">
                Page <span className="font-semibold text-gray-900">{data.page}</span> of {data.totalPages}
              </span>
              <button
                disabled={page >= data.totalPages}
                onClick={() => goToPage(page + 1)}
                className="flex items-center gap-1 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <FiChevronRight />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}