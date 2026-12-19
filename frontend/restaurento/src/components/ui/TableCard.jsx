import React from "react";

const HEADER_BREAKPOINT_CLASS = {
  md: "hidden md:grid md:grid-cols-12",
  lg: "hidden lg:grid lg:grid-cols-12",
  xl: "hidden xl:grid xl:grid-cols-12",
};

/**
 * Card-table shell with responsive column header bar and row divider container.
 */
const TableCard = ({
  columns = [],
  breakpoint = "md",
  children,
  className = "",
}) => {
  const headerClass =
    HEADER_BREAKPOINT_CLASS[breakpoint] || HEADER_BREAKPOINT_CLASS.md;

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden ${className}`}
    >
      {columns.length > 0 && (
        <div
          className={`${headerClass} gap-4 px-5 py-3 bg-gray-50/70 border-b border-gray-100 text-xs font-medium text-gray-500`}
        >
          {columns.map((col, idx) => (
            <div
              key={idx}
              className={`${col.className || ""} ${
                col.align === "right" ? "text-right" : ""
              }`}
            >
              {col.label}
            </div>
          ))}
        </div>
      )}
      <div className="divide-y divide-gray-100">{children}</div>
    </div>
  );
};

export default TableCard;
