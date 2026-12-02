import { Link } from "react-router-dom";
import { FiBriefcase, FiMail, FiMapPin } from "react-icons/fi";
import { FaFacebookF, FaLinkedinIn, FaGithub } from "react-icons/fa";

const linkClass = "text-sm text-gray-400 transition hover:text-white";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
              <FiBriefcase className="text-white" size={18} />
            </span>
            <span className="text-lg font-bold text-white">
              JobConnect <span className="text-blue-400">Nepal</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-400">
            A simple job portal that connects students and fresh graduates with small and medium employers across Nepal.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">For job seekers</h3>
          <ul className="space-y-2.5">
            <li><Link to="/jobs" className={linkClass}>Browse jobs</Link></li>
            <li><Link to="/register" className={linkClass}>Create account</Link></li>
            <li><Link to="/login" className={linkClass}>Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">For employers</h3>
          <ul className="space-y-2.5">
            <li><Link to="/post-job" className={linkClass}>Post a job</Link></li>
            <li><Link to="/company" className={linkClass}>Company profile</Link></li>
            <li><Link to="/register" className={linkClass}>Register as employer</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
          <ul className="space-y-2.5 text-sm text-gray-400">
            <li className="flex items-center gap-2"><FiMapPin size={15} /> Nepal</li>
            <li className="flex items-center gap-2"><FiMail size={15} /> your-email@example.com</li>
          </ul>
          <div className="mt-4 flex gap-3">
            {[FaFacebookF, FaLinkedinIn, FaGithub].map((Icon, i) => (
              <a key={i} href="#" aria-label="social link"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-800 text-gray-300 transition hover:bg-blue-600 hover:text-white">
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-500">
        © 2026 JobConnect Nepal · Final Year Project · Surendra Bhujel
      </div>
    </footer>
  );
}