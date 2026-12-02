export const formatSalary = (min, max) => {
  if (!min && !max) return "Negotiable";
  const f = (n) => n.toLocaleString("en-IN");
  if (min && max) return `NPR ${f(min)} – ${f(max)}`;
  return min ? `NPR ${f(min)}+` : `Up to NPR ${f(max)}`;
};

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100";