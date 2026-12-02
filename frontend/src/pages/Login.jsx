import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import {
  FiMail,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiArrowRight,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { auth } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import loginBg from "../assets/images/login-bg.jpg";

export default function Login() {
  const { loginWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await action();
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    setError("");
    setInfo("");
    if (!email)
      return setError(
        "Enter your email above first, then click Forgot Password.",
      );
    try {
      await sendPasswordResetEmail(auth, email);
      setInfo(
        "If an account exists for this email, a reset link has been sent.",
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Login with your registered email and password"
      panelTitle="Find the right job, faster."
      panelText="Sign in to see jobs matched to your role, apply in one click and follow your application status."
      bgImage={loginBg}
    >
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <FiAlertCircle className="mt-0.5 shrink-0" size={16} />
          {error}
        </div>
      )}
      {info && (
        <div className="mb-5 flex items-start gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          <FiCheckCircle className="mt-0.5 shrink-0" size={16} />
          {info}
        </div>
      )}

      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => loginWithEmail(email, password));
        }}
      >
        <InputField
          label="Email"
          icon={FiMail}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <PasswordField
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="text-right">
          <button
            type="button"
            onClick={handleForgot}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        <button
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <>
              <FiLoader className="animate-spin" size={18} /> Signing in...
            </>
          ) : (
            <>
              Login <FiArrowRight size={18} />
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
        onClick={() => run(loginWithGoogle)}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FcGoogle size={20} /> Login with Google
      </button>

      <p className="mt-8 text-center text-sm text-gray-600">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-blue-600 hover:underline"
        >
          Register now
        </Link>
      </p>
    </AuthLayout>
  );
}