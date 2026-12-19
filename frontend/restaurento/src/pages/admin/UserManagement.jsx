import React, { useState, useEffect } from "react";
import { Users, UserX, MapPin } from "lucide-react";
import { useUsers } from "../../hooks/useUsers";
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
  { label: "User", className: "md:col-span-5" },
  { label: "Location", className: "md:col-span-4" },
  { label: "Status & Action", className: "md:col-span-3", align: "right" },
];

const UserManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isError, toggleStatus } = useUsers({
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
        icon={Users}
        title="Unable to load users"
        description="Please refresh the page or try again in a moment."
      />
    );
  }

  const users = data?.data || [];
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
        title="Users"
        subtitle="Manage and monitor registered customer accounts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <AdminStatCard
          label="Total Users"
          value={(meta.totalCount || 0).toLocaleString("en-IN")}
          subtext="All registered customer accounts"
          icon={Users}
          tone="orange"
        />
        <AdminStatCard
          label="Suspended Users"
          value={(meta.suspendedCount || 0).toLocaleString("en-IN")}
          subtext="Accounts with temporary restrictions"
          icon={UserX}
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
          placeholder="Search by name or email..."
          ariaLabel="Search users"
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
            ariaLabel="Sort users"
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
            ariaLabel="Filter user status"
            align="responsive-right"
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Users List */}
      {users.length > 0 ? (
        <AdminTableCard columns={TABLE_COLUMNS} className="mb-6">
          {users.map((user) => (
            <div
              key={user._id}
              className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex items-center gap-3.5 md:col-span-5 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-orange-50 border border-gray-100">
                  <img
                    src={
                      user.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user.fullName || "User"
                      )}&background=ff5e00&color=fff`
                    }
                    alt={user.fullName}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user.fullName || "User"
                      )}&background=ff5e00&color=fff`;
                    }}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {user.fullName}
                    </h3>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium shrink-0 ${
                        user.isEmailVerified
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {user.isEmailVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {user.email}
                  </p>
                  {user.location?.address && (
                    <div className="flex items-center gap-1 md:hidden text-gray-500 mt-1 min-w-0">
                      <MapPin size={12} className="text-gray-400 shrink-0" />
                      <span className="text-xs truncate">
                        {user.location.address}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="hidden md:flex items-center md:col-span-4 min-w-0">
                {user.location?.address ? (
                  <div className="flex items-start gap-2 min-w-0">
                    <MapPin
                      size={14}
                      className="text-gray-400 shrink-0 mt-0.5"
                    />
                    <span
                      className="text-xs text-gray-600 line-clamp-2 break-words"
                      title={user.location.address}
                    >
                      {user.location.address}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Not set</span>
                )}
              </div>

              <div className="w-full md:col-span-3 min-w-0 flex items-center justify-between md:justify-end gap-3 pt-2.5 md:pt-0 border-t md:border-t-0 border-gray-100">
                <AdminStatusBadge status={user.status} />

                <AdminButton
                  size="sm"
                  variant={user.status === "active" ? "danger" : "success-outline"}
                  onClick={() => {
                    showConfirm(
                      user.status === "active"
                        ? "Suspend User?"
                        : "Activate User?",
                      `Are you sure you want to ${
                        user.status === "active" ? "suspend" : "activate"
                      } ${user.fullName}?`,
                      user.status === "active"
                        ? "Yes, Suspend"
                        : "Yes, Activate"
                    ).then((result) => {
                      if (result.isConfirmed) {
                        toggleStatus(user._id);
                      }
                    });
                  }}
                >
                  {user.status === "active" ? "Suspend" : "Activate"}
                </AdminButton>
              </div>
            </div>
          ))}
        </AdminTableCard>
      ) : (
        <AdminEmptyState
          icon={Users}
          title={hasActiveFilters ? "No matching users" : "No users found"}
          description={
            hasActiveFilters
              ? "Try adjusting your search query or status filter."
              : "Registered platform users will appear here."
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

export default UserManagement;
