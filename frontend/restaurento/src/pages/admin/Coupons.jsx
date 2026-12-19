import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Ticket,
  Timer,
  Pencil,
  Trash2,
  Eye,
  Tag,
} from "lucide-react";

import { useCoupons } from "../../hooks/useCoupons";
import useDebounce from "../../hooks/useDebounce";
import Loader from "../../components/Loader";
import CreateCouponModal from "../../components/admin/modals/CreateCouponModal";
import { showConfirm } from "../../utils/alert";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminStatCard from "../../components/admin/ui/AdminStatCard";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminPagination from "../../components/admin/ui/AdminPagination";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminSelect from "../../components/admin/ui/AdminSelect";
import AdminSearchInput from "../../components/admin/ui/AdminSearchInput";
import AdminDateRange from "../../components/admin/ui/AdminDateRange";
import AdminTableCard from "../../components/admin/ui/AdminTableCard";
import AdminButton from "../../components/admin/ui/AdminButton";

const PAGE_LIMIT = 5;

const STATUS_OPTIONS = [
  { value: "All", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Expired", label: "Expired" },
];

const SORT_OPTIONS = [
  { value: "Newest", label: "Newest" },
  { value: "Oldest", label: "Oldest" },
  { value: "Discount High to Low", label: "Discount: High–Low" },
  { value: "Discount Low to High", label: "Discount: Low–High" },
];

const TABLE_COLUMNS = [
  { label: "Coupon", className: "lg:col-span-5" },
  { label: "Validity", className: "lg:col-span-3" },
  { label: "Status & Actions", className: "lg:col-span-4", align: "right" },
];

const Coupons = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const {
    data,
    isLoading,
    createCoupon,
    isCreating,
    updateCoupon,
    isUpdating,
    deleteCoupon,
  } = useCoupons({
    page,
    limit: PAGE_LIMIT,
    search: debouncedSearch,
    status: statusFilter,
    sortBy,
    startDate: startDate || null,
    endDate: endDate || null,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, sortBy, startDate, endDate]);

  const handleDelete = async (id) => {
    const result = await showConfirm(
      "Delete Coupon?",
      "Are you sure you want to delete this coupon? This action cannot be undone.",
      "Yes, Delete it"
    );
    if (result.isConfirmed) {
      deleteCoupon(id);
    }
  };

  const handleModalSubmit = (formData) => {
    if (editingCoupon) {
      updateCoupon(
        { id: editingCoupon._id, couponData: formData },
        { onSuccess: () => setEditingCoupon(null) }
      );
    } else {
      createCoupon(formData, {
        onSuccess: () => setIsCreateOpen(false),
      });
    }
  };

  const coupons = data?.data || [];
  const stats = data?.stats || { activeCoupons: 0, expiringThisWeek: 0 };
  const pagination = data?.pagination || { totalPages: 1, totalCoupons: 0 };
  const hasActiveFilters = Boolean(
    debouncedSearch || statusFilter !== "All" || startDate || endDate
  );

  if (isLoading && !data) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="Coupons"
        subtitle="Create, monitor, and manage promotional discount codes."
        actions={
          <AdminButton
            variant="primary"
            size="lg"
            icon={Plus}
            iconSize={16}
            onClick={() => setIsCreateOpen(true)}
          >
            Create Coupon
          </AdminButton>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <AdminStatCard
          label="Active Coupons"
          value={(stats.activeCoupons || 0).toLocaleString("en-IN")}
          subtext="Currently live and redeemable"
          icon={Ticket}
          tone="emerald"
        />
        <AdminStatCard
          label="Expiring This Week"
          value={(stats.expiringThisWeek || 0).toLocaleString("en-IN")}
          subtext="Campaigns ending within 7 days"
          icon={Timer}
          tone="red"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col xl:flex-row gap-3 justify-between items-stretch xl:items-center mb-5">
        <AdminSearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          placeholder="Search by coupon code..."
          ariaLabel="Search coupons"
          className="w-full xl:flex-1 xl:max-w-sm"
        />

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full xl:w-auto">
          <AdminSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={STATUS_OPTIONS}
            prefix="Status:"
            ariaLabel="Filter coupon status"
            className="w-full sm:w-auto"
          />

          <AdminSelect
            value={sortBy}
            onChange={(val) => setSortBy(val)}
            options={SORT_OPTIONS}
            prefix="Sort:"
            ariaLabel="Sort coupons"
            align="responsive-right"
            className="w-full sm:w-auto"
          />

          <AdminDateRange
            startDate={startDate}
            endDate={endDate}
            onStartChange={setStartDate}
            onEndChange={setEndDate}
            onClear={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </div>

      {/* Coupons Card-Table */}
      {coupons.length > 0 ? (
        <AdminTableCard
          columns={TABLE_COLUMNS}
          breakpoint="lg"
          className="mb-6"
        >
          {coupons.map((coupon) => (
            <div
              key={coupon._id}
              className="p-4 sm:px-5 sm:py-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex items-center gap-3.5 lg:col-span-5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 text-[#ff5e00] flex items-center justify-center shrink-0">
                  <Tag size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {coupon.code}
                    </h3>
                    <span className="text-xs font-medium text-[#ff5e00] shrink-0">
                      {coupon.discount}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                    {coupon.discountDesc}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-3 min-w-0 flex items-center gap-6 lg:gap-4 xl:gap-6">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-gray-400 block">
                    Expires
                  </span>
                  <span className="text-xs font-medium text-gray-900 truncate block tabular-nums">
                    {coupon.validityDate}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-gray-400 block">
                    Schedule
                  </span>
                  <span
                    className={`text-xs font-medium truncate block ${
                      coupon.validityInfo === "Expired"
                        ? "text-red-600"
                        : "text-gray-600"
                    }`}
                  >
                    {coupon.validityInfo}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 min-w-0 flex flex-wrap items-center justify-between lg:justify-end gap-2.5 border-t lg:border-t-0 border-gray-100 pt-2.5 lg:pt-0">
                <AdminStatusBadge status={coupon.status} />

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Edit coupon"
                    onClick={() => setEditingCoupon(coupon.raw)}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete coupon"
                    onClick={() => handleDelete(coupon._id)}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="View coupon details"
                    onClick={() => navigate(`/admin/coupons/${coupon._id}`)}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-[#ff5e00] hover:border-orange-200 flex items-center justify-center transition-colors"
                    title="View"
                  >
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </AdminTableCard>
      ) : (
        <AdminEmptyState
          icon={Tag}
          title={hasActiveFilters ? "No matching coupons" : "No coupons yet"}
          description={
            hasActiveFilters
              ? "Try adjusting your search query, status filter, or date range."
              : "Create your first promotional coupon to offer discounts across the platform."
          }
          action={
            hasActiveFilters ? (
              <AdminButton
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setSortBy("Newest");
                  setStartDate("");
                  setEndDate("");
                  setPage(1);
                }}
              >
                Clear filters
              </AdminButton>
            ) : (
              <AdminButton
                variant="primary"
                size="md"
                onClick={() => setIsCreateOpen(true)}
              >
                Create Coupon
              </AdminButton>
            )
          }
          className="mb-6"
        />
      )}

      <AdminPagination
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalCoupons || 0}
        perPage={PAGE_LIMIT}
        itemLabel="coupons"
        onPageChange={setPage}
      />

      <CreateCouponModal
        isOpen={isCreateOpen || !!editingCoupon}
        initialData={editingCoupon}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingCoupon(null);
        }}
        onCreate={handleModalSubmit}
        isCreating={isCreating || isUpdating}
      />
    </>
  );
};

export default Coupons;
