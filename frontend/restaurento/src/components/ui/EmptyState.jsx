import React from "react";

/**
 * Centered empty-state card with icon, title, description, and optional action.
 */
const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) => {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] py-14 px-6 text-center ${className}`}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-full bg-gray-50 border border-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
          <Icon size={20} />
        </div>
      )}
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      {description && (
        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
};

export default EmptyState;
