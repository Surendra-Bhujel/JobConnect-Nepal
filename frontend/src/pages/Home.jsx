import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiSearch, FiMapPin, FiBriefcase, FiUsers, FiHome, FiArrowRight, FiUserPlus, FiSend,
  FiCheckCircle, FiCode, FiDollarSign, FiTrendingUp, FiBookOpen, FiHeart, FiTool, FiCoffee,
  FiGrid, FiZap, FiSettings, FiPieChart, FiSun, FiPenTool, FiShield,
} from "react-icons/fi";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../constants";
import JobCard from "../components/JobCard";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import heroBg from "../assets/images/hero-bg.jpg";
import seekerImg from "../assets/images/job-seeker.jpg";
import employerImg from "../assets/images/employer-cta.jpg";

const categoryIcons = {
  "IT & Software": FiCode,
  "Civil Engineering": FiTool,
  "Electrical Engineering": FiZap,
  "Mechanical Engineering": FiSettings,
  "Banking & Finance": FiDollarSign,
  Accounting: FiPieChart,
  "Sales & Marketing": FiTrendingUp,
  "Education & Training": FiBookOpen,
  "Healthcare & Nursing": FiHeart,
  "Hospitality & Tourism": FiCoffee,
  Agriculture: FiSun,
  "Administration & HR": FiUsers,
  "Design & Media": FiPenTool,
  Legal: FiShield,
  Other: FiGrid,
};

const popular = ["Software", "Accountant", "Engineer", "Teacher", "Internship"];

const steps = [
  { icon: FiUserPlus, title: "Create your account", text: "Register for free as a job seeker or an employer in under a minute." },
  { icon: FiSearch, title: "Find the right job", text: "Search and filter by category, location, job type and work mode." },
  { icon: FiSend, title: "Apply and track", text: "Apply in one click and follow your application status." },
];

const float = (delay) => ({
  animate: { y: [0, -10, 0] },
  transition: { duration: 4, repeat: Infinity, ease: "easeInOut", delay },
});

function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { dbUser } = useAuth();
  const [search, setSearch] = useState({ q: "", location: "" });
  const [overview, setOverview] = useState({
    stats: { liveJobs: 0, vacancies: 0, companies: 0 },
    categories: [],
    companies: [],
  });
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    api.get("/stats").then(({ data }) => setOverview(data)).catch(() => {});
    api.get("/jobs", { params: { limit: 6 } }).then(({ data }) => setLatest(data.jobs)).catch(() => {});
  }, []);

  const goSearch = (params) => navigate(`/jobs?${new URLSearchParams(params).toString()}`);

  const handleSubmit = (e) => {
    e.preventDefault();
    goSearch(Object.fromEntries(Object.entries(search).filter(([, v]) => v.trim())));
  };

  const countFor = (name) => overview.categories.find((c) => c.name === name)?.count || 0;

  const heroStats = [
    { icon: FiBriefcase, label: "Live jobs", value: overview.stats.liveJobs },
    { icon: FiUsers, label: "Vacancies", value: overview.stats.vacancies },
    { icon: FiHome, label: "Companies", value: overview.stats.companies },
  ];

  const inputClass =
    "w-full rounded-xl bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300";

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden text-white">
        {/* Background photo */}
        <img src={heroBg} alt="" className="absolute inset-0 h-full w-full object-cover object-right" />
        {/* Blue overlay: strong on the left for text, lighter on the right so the photo shows */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/85 to-blue-900/60 lg:to-blue-900/10" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 lg:py-28">
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium backdrop-blur"
            >
              Jobs for students, graduates and small employers
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-5 text-4xl font-bold leading-tight sm:text-5xl"
            >
              Start your career <span className="text-blue-300">journey today</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 max-w-lg text-blue-100"
            >
              Search jobs by title, skill or location, apply in one click and follow every application from start to finish.
            </motion.p>

            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 grid gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:grid-cols-[1fr_1fr_auto]"
            >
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
                  placeholder="Location"
                  value={search.location}
                  onChange={(e) => setSearch({ ...search, location: e.target.value })}
                />
              </div>
              <button className="rounded-xl bg-blue-600 px-8 py-3 cursor-pointer text-sm font-semibold text-white transition hover:bg-blue-700">
                Search jobs
              </button>
            </motion.form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-blue-200">Popular:</span>
              {popular.map((p) => (
                <button
                  key={p}
                  onClick={() => goSearch({ q: p })}
                  className="rounded-full bg-white/15 px-3 py-1 backdrop-blur transition hover:bg-white/25"
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {heroStats.map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                    <Icon size={18} />
                  </span>
                  <p className="text-3xl font-bold">
                    <CountUp value={value} />
                  </p>
                  <p className="text-xs text-blue-200">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Floating badges over the photo (desktop only) */}
          <motion.div
            {...float(0)}
            className="absolute right-6 top-24 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 text-gray-900 shadow-xl lg:flex"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600">
              <FiCheckCircle />
            </span>
            <div>
              <p className="text-xs text-gray-400">Application status</p>
              <p className="text-sm font-semibold">Shortlisted</p>
            </div>
          </motion.div>

          <motion.div
            {...float(1.5)}
            className="absolute bottom-16 right-24 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 text-gray-900 shadow-xl lg:flex"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <FiBriefcase />
            </span>
            <div>
              <p className="text-xs text-gray-400">New job posted</p>
              <p className="text-sm font-semibold">React Developer</p>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        {/* CATEGORIES */}
        <Reveal>
          <SectionHeader title="Browse by profession" subtitle="Find jobs in your field" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((name) => {
              const Icon = categoryIcons[name] || FiGrid;
              const count = countFor(name);
              return (
                <Link
                  key={name}
                  to={`/jobs?category=${encodeURIComponent(name)}`}
                  className="group rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={22} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-gray-900">{name}</p>
                  <p className="text-xs text-gray-500">
                    {count} open job{count === 1 ? "" : "s"}
                  </p>
                </Link>
              );
            })}
          </div>
        </Reveal>

        {/* LATEST JOBS */}
        <Reveal>
          <SectionHeader
            title="Latest jobs"
            subtitle="Freshly posted vacancies"
            action={
              <Link to="/jobs" className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">
                View all jobs <FiArrowRight />
              </Link>
            }
          />
          {latest.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center text-gray-500">No jobs have been posted yet.</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {latest.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </Reveal>

        {/* EMPLOYERS HIRING */}
        {overview.companies.length > 0 && (
          <Reveal>
            <SectionHeader title="Employers hiring now" subtitle="Companies with open vacancies" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {overview.companies.map((c) => (
                <Link
                  key={c.id}
                  to={`/jobs?q=${encodeURIComponent(c.name)}`}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-center transition hover:border-blue-300 hover:shadow-md"
                >
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xl font-bold text-white">
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                  <p className="mt-3 truncate font-semibold text-gray-900">{c.name}</p>
                  <p className="truncate text-xs text-gray-500">{c.industry || c.location || "Employer"}</p>
                  <p className="mt-2 text-xs font-medium text-blue-600">
                    {c.openJobs} open job{c.openJobs === 1 ? "" : "s"}
                  </p>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        {/* WHY JOBCONNECT (job-seeker.jpg) */}
        <Reveal>
          <div className="grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2">
            <img
              src={seekerImg}
              alt="Job seeker working on a laptop"
              className="h-64 w-full object-cover md:h-full"
            />
            <div className="p-8 sm:p-10">
              <h2 className="text-2xl font-bold text-gray-900">Built for students and fresh graduates</h2>
              <p className="mt-2 text-sm text-gray-500">
                A clean portal without the clutter, so you can focus on finding the right job.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Jobs matched to your profession and skills",
                  "Clear application status: Pending, Shortlisted, Rejected, Hired",
                  "Free to start, with optional premium features",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-sm text-gray-700">
                    <FiCheckCircle className="mt-0.5 shrink-0 text-blue-600" size={18} /> {t}
                  </li>
                ))}
              </ul>
              {!dbUser && (
                <Link
                  to="/register"
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Create free account <FiArrowRight />
                </Link>
              )}
            </div>
          </div>
        </Reveal>

        {/* HOW IT WORKS */}
        <Reveal>
          <SectionHeader title="How it works" subtitle="Three simple steps" />
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Icon size={22} />
                  </span>
                  <span className="text-4xl font-bold text-gray-100">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
                <p className="mt-1 text-sm text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* EMPLOYER CTA (employer-cta.jpg) */}
        {(!dbUser || dbUser.role === "EMPLOYER") && (
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl text-white">
              <img src={employerImg} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 to-blue-700/70" />
              <div className="relative flex flex-wrap items-center justify-between gap-6 p-8 sm:p-12">
                <div>
                  <h2 className="text-2xl font-bold">Hiring? Post your first job for free</h2>
                  <p className="mt-1 text-blue-100">Create a company profile and start receiving applications today.</p>
                </div>
                <Link
                  to={dbUser ? "/post-job" : "/register"}
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  {dbUser ? "Post a job" : "Get started"}
                </Link>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}