import React, { useId } from "react";
import { X } from "lucide-react";

/**
 * Responsive start/end date range selector with optional clear action.
 */
const DateRange = ({
  startId,
  endId,
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  onClear,
  className = "",
}) => {
  const baseId = useId();
  const resolvedStartId = startId || `${baseId}-start`;
  const resolvedEndId = endId || `${baseId}-end`;
  const hasValue = Boolean(startDate || endDate);

  return (
    <div
      className={`flex items-center gap-2 w-full sm:w-auto ${className}`}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-2 flex-1 min-w-0">
        <input
          id={resolvedStartId}
          name="startDate"
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => onStartChange(e.target.value)}
          className="w-full min-w-0 sm:w-auto h-10 px-3 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
        />
        <span className="text-xs font-medium text-gray-400 text-center">
          to
        </span>
        <input
          id={resolvedEndId}
          name="endDate"
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => onEndChange(e.target.value)}
          className="w-full min-w-0 sm:w-auto h-10 px-3 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
        />
      </div>
      {hasValue && onClear && (
        <button
          type="button"
          aria-label="Clear date range"
          title="Clear dates"
          onClick={onClear}
          className="h-10 w-10 rounded-lg border border-gray-200 bg-white text-gray-400 hover:text-gray-700 hover:bg-gray-50 flex items-center justify-center shrink-0 transition-colors"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
};

export default DateRange;
