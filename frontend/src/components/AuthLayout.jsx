import { FiBriefcase, FiTarget, FiActivity, FiCheckCircle } from "react-icons/fi";

const perks = [
  { icon: FiTarget, text: "Jobs matched to your profession and skills" },
  { icon: FiActivity, text: "Track every application status" },
  { icon: FiCheckCircle, text: "Free to start, upgrade only if you need more" },
];

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${light ? "bg-white/20 backdrop-blur" : "bg-blue-600"}`}>
        <FiBriefcase size={20} className="text-white" />
      </div>
      <span className={`text-lg font-bold ${light ? "text-white" : "text-gray-900"}`}>
        JobConnect <span className={light ? "text-blue-200" : "text-blue-600"}>Nepal</span>
      </span>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, panelTitle, panelText, bgImage, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-900/10 md:grid-cols-2">
        {/* Left panel with photo (desktop only) */}
        <div className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden bg-blue-800 p-10 text-white md:flex">
          {bgImage && (
            <img src={bgImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-900/70 to-blue-800/40" />

          <div className="relative">
            <Logo light />
          </div>

          <div className="relative">
            <h1 className="text-3xl font-bold leading-tight">{panelTitle}</h1>
            <p className="mt-3 text-sm text-blue-100">{panelText}</p>

            <ul className="mt-6 space-y-3 rounded-2xl bg-white/10 p-5 backdrop-blur-md">
              {perks.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20">
                    <Icon size={16} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-xs text-blue-200">© 2026 JobConnect Nepal</p>
          </div>
        </div>

        {/* Right panel: form */}
        <div className="p-8 sm:p-12">
          <div className="mb-8 md:hidden">
            <Logo />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
          <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}