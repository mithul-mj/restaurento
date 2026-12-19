import React from "react";

const TONE_MAP = {
  neutral: "bg-gray-50 text-gray-500 border-gray-100",
  orange: "bg-orange-50/80 text-[#ff5e00] border-orange-100",
  emerald: "bg-emerald-50/80 text-emerald-600 border-emerald-100",
  red: "bg-red-50/80 text-red-500 border-red-100",
  blue: "bg-blue-50/80 text-blue-600 border-blue-100",
};

/**
 * Minimal KPI metric card with tabular numbers and optional icon/badge.
 */
const StatCard = ({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "neutral",
  badge,
  className = "",
}) => {
  const iconTone = TONE_MAP[tone] || TONE_MAP.neutral;

  return (
    <div
      className={`bg-white p-4 sm:p-5 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between gap-3 transition-colors hover:border-gray-300/80 ${className}`}
    >
      <div className="flex items-start justify-between gap-2 min-h-[2rem]">
        <span className="text-xs font-medium text-gray-500 leading-snug pt-0.5">
          {label}
        </span>
        {Icon ? (
          <div
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${iconTone}`}
          >
            <Icon size={16} />
          </div>
        ) : badge ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-orange-50 text-[#ff5e00] border border-orange-200/70 shrink-0 tabular-nums">
            {badge}
          </span>
        ) : null}
      </div>

      <div className="min-w-0">
        <div className="text-2xl font-semibold text-gray-900 tracking-tight tabular-nums break-words">
          {value}
        </div>
        {subtext && (
          <div className="mt-1 text-xs text-gray-500">{subtext}</div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
