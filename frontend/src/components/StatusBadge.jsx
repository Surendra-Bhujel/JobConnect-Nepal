import { FiClock, FiStar, FiXCircle, FiCheckCircle } from "react-icons/fi";

const styles = {
  PENDING: { cls: "bg-amber-50 text-amber-700", icon: FiClock, label: "Pending" },
  SHORTLISTED: { cls: "bg-blue-50 text-blue-700", icon: FiStar, label: "Shortlisted" },
  REJECTED: { cls: "bg-red-50 text-red-700", icon: FiXCircle, label: "Rejected" },
  HIRED: { cls: "bg-green-50 text-green-700", icon: FiCheckCircle, label: "Hired" },
};

export default function StatusBadge({ status }) {
  const { cls, icon: Icon, label } = styles[status] || styles.PENDING;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      <Icon size={13} /> {label}
    </span>
  );
}