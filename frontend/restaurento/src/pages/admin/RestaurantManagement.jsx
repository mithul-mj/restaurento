import React, { useState, useEffect } from "react";
import { Store, MapPin, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useRestaurants } from "../../hooks/useRestaurants";
import { showConfirm } from "../../utils/alert";
import useDebounce from "../../hooks/useDebounce";
import Loader from "../../components/Loader";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminStatCard from "../../components/admin/ui/AdminStatCard";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminPagination from "../../components/admin/ui/AdminPagination";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminSelect from "../../components/admin/ui/AdminSelect";
import AdminSearchInput from "../../components/admin/ui/AdminSearchInput";
import AdminTableCard from "../../components/admin/ui/AdminTableCard";
import AdminButton from "../../components/admin/ui/AdminButton";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "a-z", label: "A–Z" },
  { value: "z-a", label: "Z–A" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const TABLE_COLUMNS = [
  { label: "Restaurant & Owner", className: "lg:col-span-5" },
  { label: "Location", className: "lg:col-span-3" },
  { label: "Status & Actions", className: "lg:col-span-4", align: "right" },
];

const RestaurantManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isError, toggleStatus } = useRestaurants({
    page,
    limit: 8,
    search: debouncedSearch,
    sortBy,
    status: statusFilter,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sortBy, statusFilter]);

  if (isLoading && !data) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }
  if (isError) {
    return (
      <AdminEmptyState
        icon={Store}
        title="Unable to load restaurants"
        description="Please refresh the page or try again in a moment."
      />
    );
  }

  const restaurants = data?.data || [];
  const meta = data?.meta || {
    totalCount: 0,
    suspendedCount: 0,
    currentPage: 1,
    totalPages: 1,
  };
  const hasActiveFilters = Boolean(debouncedSearch || statusFilter !== "all");

  return (
    <>
      <AdminPageHeader
        title="Restaurants"
        subtitle="Manage partner restaurants, onboarding status, and access."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <AdminStatCard
          label="Total Restaurants"
          value={(meta.totalCount || 0).toLocaleString("en-IN")}
          subtext="All registered restaurant partners"
          icon={Store}
          tone="orange"
        />
        <AdminStatCard
          label="Suspended Restaurants"
          value={(meta.suspendedCount || 0).toLocaleString("en-IN")}
          subtext="Accounts with temporary restrictions"
          icon={Store}
          tone="red"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center mb-5">
        <AdminSearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
          placeholder="Search by restaurant name or email..."
          ariaLabel="Search restaurants"
          className="w-full md:flex-1 md:max-w-sm"
        />

        <div className="grid grid-cols-2 sm:flex gap-2.5 w-full md:w-auto items-center">
          <AdminSelect
            value={sortBy}
            onChange={(val) => {
              setSortBy(val);
              setPage(1);
            }}
            options={SORT_OPTIONS}
            prefix="Sort:"
            ariaLabel="Sort restaurants"
            className="w-full sm:w-auto"
          />

          <AdminSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
            prefix="Status:"
            ariaLabel="Filter restaurant status"
            align="responsive-right"
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Restaurants List */}
      {restaurants.length > 0 ? (
        <AdminTableCard
          columns={TABLE_COLUMNS}
          breakpoint="lg"
          className="mb-6"
        >
          {restaurants.map((restaurant) => {
            const isNew = restaurant.verificationStatus === "new";
            const address =
              restaurant.address || restaurant.location?.address;
            const isOnboarded =
              restaurant.isOnboardingCompleted ||
              restaurant.isOnbordingCompleted;

            return (
              <div
                key={restaurant._id}
                className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-3.5 lg:col-span-5 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-orange-50 border border-gray-100">
                    <img
                      src={
                        restaurant.logo ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          restaurant.restaurantName || "R"
                        )}&background=ff5e00&color=fff`
                      }
                      alt={restaurant.restaurantName || "Restaurant"}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          restaurant.restaurantName || "R"
                        )}&background=ff5e00&color=fff`;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {isNew ? (
                        <span className="text-gray-500">
                          {restaurant.restaurantName || "Name not set"}
                        </span>
                      ) : (
                        <Link
                          to={`/admin/restaurants/${restaurant._id}`}
                          className="hover:text-[#ff5e00] transition-colors"
                        >
                          {restaurant.restaurantName || "Name not set"}
                        </Link>
                      )}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5 min-w-0">
                      <span className="text-gray-700 truncate">
                        {restaurant.fullName}
                      </span>
                      <span className="text-gray-300 shrink-0">•</span>
                      <span className="truncate">{restaurant.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${
                          restaurant.isEmailVerified
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {restaurant.isEmailVerified
                          ? "Verified"
                          : "Unverified"}
                      </span>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${
                          isOnboarded
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isOnboarded ? "Onboarded" : "Pending Onboarding"}
                      </span>
                    </div>
                    {address && (
                      <div className="flex items-center gap-1 lg:hidden text-gray-500 mt-1.5 min-w-0">
                        <MapPin
                          size={12}
                          className="text-gray-400 shrink-0"
                        />
                        <span className="text-xs truncate">{address}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="hidden lg:flex items-center lg:col-span-3 min-w-0">
                  {address ? (
                    <div className="flex items-start gap-2 min-w-0">
                      <MapPin
                        size={14}
                        className="text-gray-400 shrink-0 mt-0.5"
                      />
                      <span
                        className="text-xs text-gray-600 line-clamp-2 break-words"
                        title={address}
                      >
                        {address}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Not set</span>
                  )}
                </div>

                <div className="w-full lg:col-span-4 min-w-0 flex items-center justify-between lg:justify-end gap-2.5 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                  <AdminStatusBadge status={restaurant.status} />

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isNew ? (
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 cursor-not-allowed"
                        title="Details not available"
                      >
                        <EyeOff size={16} />
                      </span>
                    ) : (
                      <Link
                        to={`/admin/restaurants/${restaurant._id}`}
                        className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:text-[#ff5e00] hover:border-orange-200 transition-colors"
                        title="View Details"
                        aria-label={`View ${restaurant.restaurantName}`}
                      >
                        <Eye size={16} />
                      </Link>
                    )}

                    <AdminButton
                      size="sm"
                      variant={
                        restaurant.status === "active"
                          ? "danger"
                          : "success-outline"
                      }
                      onClick={() => {
                        showConfirm(
                          restaurant.status === "active"
                            ? "Suspend Restaurant?"
                            : "Activate Restaurant?",
                          `Are you sure you want to ${
                            restaurant.status === "active"
                              ? "suspend"
                              : "activate"
                          } ${restaurant.restaurantName || "this restaurant"}?`,
                          restaurant.status === "active"
                            ? "Yes, Suspend"
                            : "Yes, Activate"
                        ).then((result) => {
                          if (result.isConfirmed) {
                            toggleStatus(restaurant._id);
                          }
                        });
                      }}
                    >
                      {restaurant.status === "active" ? "Suspend" : "Activate"}
                    </AdminButton>
                  </div>
                </div>
              </div>
            );
          })}
        </AdminTableCard>
      ) : (
        <AdminEmptyState
          icon={Store}
          title={
            hasActiveFilters
              ? "No matching restaurants"
              : "No restaurants found"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query or status filter."
              : "Registered partner restaurants will appear here."
          }
          action={
            hasActiveFilters ? (
              <AdminButton
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setSortBy("newest");
                  setPage(1);
                }}
              >
                Clear filters
              </AdminButton>
            ) : null
          }
          className="mb-6"
        />
      )}

      <AdminPagination
        page={page}
        totalPages={meta.totalPages}
        onPageChange={setPage}
      />
    </>
  );
};

export default RestaurantManagement;
