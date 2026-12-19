import React from "react";

/**
 * Minimal card container with optional header bar, icon, and right slot.
 */
const Card = ({
  title,
  subtitle,
  icon: Icon,
  headerRight,
  children,
  noPadding = false,
  className = "",
  bodyClassName = "",
}) => {
  return (
    <section
      className={`bg-white rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${
        noPadding ? "overflow-hidden" : "p-5 sm:p-6"
      } ${className}`}
    >
      {(title || headerRight) && (
        <div
          className={`flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5 sm:gap-3 ${
            noPadding
              ? "px-5 py-4 border-b border-gray-100"
              : "mb-4 pb-3.5 border-b border-gray-100"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {Icon && (
              <Icon size={16} className="text-[#ff5e00] mt-0.5 shrink-0" />
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-sm sm:text-base font-semibold text-gray-900 tracking-tight">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
};

export default Card;
