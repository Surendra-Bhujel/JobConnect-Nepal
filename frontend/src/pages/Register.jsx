import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiPhone, FiMail, FiBriefcase, FiAlertCircle, FiLoader, FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import registerBg from "../assets/images/register-bg.jpg";
import { getErrorMessage } from "../utils/authErrors";

const roles = [
  { value: "SEEKER", label: "Job Seeker", hint: "Find and apply for jobs", icon: FiUser },
  { value: "EMPLOYER", label: "Employer", hint: "Post jobs and hire", icon: FiBriefcase },
];

export default function Register() {
  const { registerWithEmail, registerWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", role: "SEEKER" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It's free and takes less than a minute"
      panelTitle="Register, apply and get hired."
      panelText="Build your profile as a job seeker, or post vacancies and manage applicants as an employer."
      bgImage={registerBg}
    >
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <FiAlertCircle className="mt-0.5 shrink-0" size={16} />
          {error}
        </div>
      )}

      <p className="mb-2 text-sm font-medium text-gray-700">I am a</p>
      <div className="mb-6 grid grid-cols-2 gap-3">
        {roles.map(({ value, label, hint, icon: Icon }) => {
          const active = form.role === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setForm({ ...form, role: value })}
              className={`rounded-xl border-2 p-3 text-left transition ${
                active ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <Icon size={20} className={active ? "text-blue-600" : "text-gray-400"} />
              <p className={`mt-2 text-sm font-semibold ${active ? "text-blue-700" : "text-gray-800"}`}>{label}</p>
              <p className="text-xs text-gray-500">{hint}</p>
            </button>
          );
        })}
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => registerWithEmail(form));
        }}
      >
        <InputField
          label="Full name"
          icon={FiUser}
          name="name"
          placeholder="Your full name"
          value={form.name}
          onChange={handleChange}
          minLength={2}
          required
        />

        <InputField
          label="Mobile number"
          icon={FiPhone}
          name="phone"
          placeholder="98XXXXXXXX"
          value={form.phone}
          onChange={handleChange}
          pattern="9[78][0-9]{8}"
          title="Enter a 10-digit Nepali mobile number starting with 97 or 98"
        />

        <InputField
          label="Email"
          icon={FiMail}
          type="email"
          name="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          required
        />

        <PasswordField
          name="password"
          placeholder="At least 6 characters"
          value={form.password}
          onChange={handleChange}
          minLength={6}
          required
        />

        <button
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <>
              <FiLoader className="animate-spin" size={18} /> Creating account...
            </>
          ) : (
            <>
              Create account <FiArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs font-medium text-gray-400">
        <div className="h-px flex-1 bg-gray-200" />
        OR
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <button
        disabled={busy}
        onClick={() => run(() => registerWithGoogle(form.role))}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FcGoogle size={20} /> Register with Google
      </button>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-blue-600 hover:underline">
          Login here
        </Link>
      </p>
    </AuthLayout>
  );
}