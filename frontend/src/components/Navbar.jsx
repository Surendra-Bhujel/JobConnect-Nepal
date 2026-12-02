import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiBriefcase } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `text-sm font-medium ${isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-900"}`;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
            <FiBriefcase className="text-white" size={18} />
          </span>
          <span className="text-lg font-bold text-gray-900">
            JobConnect <span className="text-blue-600">Nepal</span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={linkClass}>
            Jobs
          </NavLink>{" "}
          {dbUser?.role === "EMPLOYER" && (
            <>
              <NavLink to="/my-jobs" className={linkClass}>
                My Jobs
              </NavLink>
              <NavLink to="/post-job" className={linkClass}>
                Post Job
              </NavLink>
              <NavLink to="/company" className={linkClass}>
                Company
              </NavLink>
            </>
          )}
          {dbUser ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                {dbUser.name.split(" ")[0]}
              </NavLink>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
