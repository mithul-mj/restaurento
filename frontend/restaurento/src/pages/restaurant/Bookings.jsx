import React, { useState, useEffect } from "react";
import { Calendar, Users, ArrowUpRight, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRestaurantBookings } from "../../hooks/useRestaurantBookings";
import useDebounce from "../../hooks/useDebounce";
import {
  formatDate,
  formatTime12Hour,
  isPastBooking,
} from "../../utils/timeUtils";
import PageHeader from "../../components/ui/PageHeader";
import SearchInput from "../../components/ui/SearchInput";
import TableCard from "../../components/ui/TableCard";
import StatusBadge from "../../components/ui/StatusBadge";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

const PAGE_LIMIT = 8;

const STATUS_TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "canceled", label: "Canceled" },
];

const TABLE_COLUMNS = [
  { label: "Customer", className: "xl:col-span-3" },
  { label: "Schedule", className: "xl:col-span-2" },
  { label: "Guests", className: "xl:col-span-2" },
  { label: "Order Total", className: "xl:col-span-2" },
  { label: "Status & Action", className: "xl:col-span-3", align: "right" },
];

const Bookings = () => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useRestaurantBookings({
    page,
    limit: PAGE_LIMIT,
    status: activeTab,
    search: debouncedSearch,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, activeTab]);

  const bookings = data?.data || [];
  const meta = data?.meta || {
    totalCount: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: PAGE_LIMIT,
  };
  const hasActiveFilters = Boolean(debouncedSearch);

  const renderBookingBadge = (booking) => {
    if (booking.status === "canceled") {
      return (
        <StatusBadge
          status="canceled"
          label={
            booking.canceledBy === "RESTAURANT"
              ? "Canceled by you"
              : "Canceled"
          }
        />
      );
    }
    if (booking.status === "checked-in") {
      return <StatusBadge status="checked-in" label="Checked In" />;
    }
    if (activeTab === "completed" || isPastBooking(booking)) {
      return <StatusBadge status="completed" label="Completed" />;
    }
    return <StatusBadge status="confirmed" label="Confirmed" />;
  };

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle="Manage and track reservations across all statuses."
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center mb-5">
        <div
          role="tablist"
          aria-label="Booking status filter"
          className="inline-flex bg-white border border-gray-200/80 p-1 rounded-lg w-full md:w-auto md:shrink-0 gap-1 overflow-x-auto no-scrollbar"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#fff5eb] text-[#ff5e00] font-semibold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search by guest or email..."
          ariaLabel="Search bookings"
          className="w-full md:w-72 md:shrink-0"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200/80 divide-y divide-gray-100 mb-6">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="p-4 sm:px-5 animate-pulse flex items-center gap-4"
            >
              <div className="w-9 h-9 bg-gray-100 rounded-lg shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3.5 bg-gray-100 rounded w-1/4" />
                <div className="h-3 bg-gray-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load bookings"
          description="Something went wrong while fetching reservations."
          action={
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              Try again
            </Button>
          }
          className="mb-6"
        />
      ) : bookings.length > 0 ? (
        <TableCard
          columns={TABLE_COLUMNS}
          breakpoint="xl"
          className="mb-6"
        >
          {bookings.map((booking) => {
            const customerName = booking.user?.fullName || "Guest";
            const initial = customerName.charAt(0).toUpperCase();
            const itemCount = booking.preOrderItems?.length || 0;
            const amount = Number(booking.totalAmount || 0).toLocaleString(
              "en-IN",
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            );

            return (
              <div
                key={booking._id}
                className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 xl:grid-cols-12 gap-3 xl:gap-4 items-center hover:bg-gray-50/50 transition-colors"
              >
                {/* Customer */}
                <div className="flex items-center gap-3 xl:col-span-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#fff5eb] border border-orange-100 flex items-center justify-center text-[#ff5e00] text-sm font-semibold shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {customerName}
                    </p>
                    {booking.user?.email && (
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {booking.user.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Schedule */}
                <div className="xl:col-span-2 flex items-center justify-between xl:block min-w-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 xl:hidden">
                    Schedule
                  </span>
                  <div className="text-right xl:text-left min-w-0">
                    <p className="text-sm font-medium text-gray-900 tabular-nums whitespace-nowrap">
                      {formatDate(booking.bookingDate, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-xs text-gray-500 tabular-nums mt-0.5 whitespace-nowrap">
                      {formatTime12Hour(booking.slotTime)}
                    </p>
                  </div>
                </div>

                {/* Guests */}
                <div className="xl:col-span-2 flex items-center justify-between xl:block min-w-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 xl:hidden">Guests</span>
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 whitespace-nowrap">
                    <Users size={14} className="text-gray-400 shrink-0" />
                    <span className="tabular-nums">
                      {booking.guests}{" "}
                      {booking.guests === 1 ? "Guest" : "Guests"}
                    </span>
                  </div>
                </div>

                {/* Order Total */}
                <div className="xl:col-span-2 flex items-center justify-between xl:block min-w-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-100">
                  <span className="text-xs text-gray-500 xl:hidden">
                    Order Total
                  </span>
                  <div className="text-right xl:text-left min-w-0">
                    <p className="text-sm font-semibold text-gray-900 tabular-nums whitespace-nowrap">
                      ₹{amount}
                    </p>
                    <p className="text-[11px] font-medium text-gray-500 tabular-nums whitespace-nowrap">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                {/* Status & Action */}
                <div className="xl:col-span-3 flex items-center justify-between xl:justify-end gap-2.5 pt-2.5 xl:pt-0 border-t xl:border-t-0 border-gray-100">
                  {renderBookingBadge(booking)}
                  <button
                    type="button"
                    aria-label={`View booking for ${customerName}`}
                    title="View details"
                    onClick={() =>
                      navigate(`/restaurant/bookings/${booking._id}`)
                    }
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-[#ff5e00] hover:border-orange-200 flex items-center justify-center transition-colors shrink-0"
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </TableCard>
      ) : (
        <EmptyState
          icon={Calendar}
          title={
            hasActiveFilters ? "No matching bookings" : "No bookings found"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query or switching booking tabs."
              : `No ${activeTab} bookings recorded yet.`
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
              >
                Clear search
              </Button>
            ) : null
          }
          className="mb-6"
        />
      )}

      <Pagination
        page={page}
        totalPages={meta.totalPages}
        totalItems={meta.totalCount || 0}
        perPage={meta.perPage || PAGE_LIMIT}
        itemLabel="bookings"
        onPageChange={setPage}
      />
    </>
  );
};

export default Bookings;
