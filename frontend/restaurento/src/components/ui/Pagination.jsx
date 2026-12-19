import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Responsive pagination bar with safe 0-item handling and tabular counts.
 */
const Pagination = ({
  page = 1,
  totalPages = 1,
  totalItems,
  perPage,
  itemLabel = "results",
  onPageChange,
}) => {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(1, page || 1), safeTotalPages);
  const hasCounts = typeof totalItems === "number" && typeof perPage === "number";
  const start = totalItems === 0 ? 0 : (safePage - 1) * perPage + 1;
  const end = hasCounts ? Math.min(safePage * perPage, totalItems) : 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-gray-200/75">
      <p className="text-xs text-gray-500 order-2 sm:order-1 tabular-nums">
        {hasCounts ? (
          <>
            Showing{" "}
            <span className="font-medium text-gray-900">
              {start}–{end}
            </span>{" "}
            of <span className="font-medium text-gray-900">{totalItems}</span>{" "}
            {itemLabel}
          </>
        ) : (
          <>
            Page <span className="font-medium text-gray-900">{safePage}</span> of{" "}
            <span className="font-medium text-gray-900">{safeTotalPages}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-2 order-1 sm:order-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
        >
          <ChevronLeft size={14} />
          <span>Previous</span>
        </button>

        <span className="text-xs font-medium text-gray-600 px-2 tabular-nums">
          {safePage} / {safeTotalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
          disabled={safePage >= safeTotalPages}
          className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
        >
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
