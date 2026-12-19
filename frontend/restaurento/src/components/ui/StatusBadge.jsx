import React from "react";

const STATUS_STYLES = {
  active: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  approved: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  paid: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  verified: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  "checked-in": {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  confirmed: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  completed: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  open: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  suspended: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  rejected: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  expired: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  refund: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  canceled: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  cancelled: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  banned: {
    pill: "bg-red-50 text-red-700 border-red-200/70",
    dot: "bg-red-500",
  },
  pending: {
    pill: "bg-amber-50 text-amber-700 border-amber-200/70",
    dot: "bg-amber-500",
  },
  unverified: {
    pill: "bg-amber-50 text-amber-700 border-amber-200/70",
    dot: "bg-amber-500",
  },
  closed: {
    pill: "bg-amber-50 text-amber-700 border-amber-200/70",
    dot: "bg-amber-500",
  },
  paused: {
    pill: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
  inactive: {
    pill: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
  new: {
    pill: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
};

/**
 * Compact status pill with color-coded dot indicator.
 */
const StatusBadge = ({ status, label, showDot = true, className = "" }) => {
  const key = String(status || "").toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.inactive;
  const displayLabel = label || status || "Unknown";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize whitespace-nowrap shrink-0 ${style.pill} ${className}`}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
      )}
      {displayLabel}
    </span>
  );
};

export default StatusBadge;
