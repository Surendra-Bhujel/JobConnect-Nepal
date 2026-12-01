export default function InputField({ label, icon: Icon, rightElement, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
        )}
        <input
          {...props}
          className={`w-full rounded-xl border border-gray-300 bg-gray-50 py-3 text-sm transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 ${
            Icon ? "pl-11" : "pl-4"
          } ${rightElement ? "pr-11" : "pr-4"}`}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
    </div>
  );
}