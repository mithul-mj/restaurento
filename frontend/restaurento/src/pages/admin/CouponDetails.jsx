import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useCoupons } from "../../hooks/useCoupons";
import {
  Edit,
  Trash2,
  Tag,
  Info,
  Calendar,
  Clock,
  SlidersHorizontal,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import couponService from "../../services/coupon.service";
import Loader from "../../components/Loader";
import { showConfirm } from "../../utils/alert";
import CreateCouponModal from "../../components/admin/modals/CreateCouponModal";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminButton from "../../components/admin/ui/AdminButton";

const CouponDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { deleteCoupon, isDeleting, updateCoupon, isUpdating } = useCoupons();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["coupon", id],
    queryFn: () => couponService.getCouponById(id),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }
  if (error) {
    return (
      <AdminEmptyState
        icon={Tag}
        title="Unable to load coupon"
        description={error.message || "Please try again in a moment."}
      />
    );
  }

  const coupon = data?.data;
  if (!coupon) {
    return (
      <AdminEmptyState
        icon={Tag}
        title="Coupon not found"
        description="This coupon may have been deleted."
        action={
          <button
            type="button"
            onClick={() => navigate("/admin/coupons")}
            className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Back to Coupons
          </button>
        }
      />
    );
  }

  const isActive =
    coupon.isActive &&
    (!coupon.expiryDate || new Date(coupon.expiryDate) > new Date());
  const usagePercent = coupon.usageLimit
    ? (coupon.usageCount / coupon.usageLimit) * 100
    : 0;

  const formattedExpiryDate = coupon.expiryDate
    ? new Date(coupon.expiryDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "No expiry";

  const formattedCreatedDate = new Date(coupon.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  const daysLeft = coupon.expiryDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(coupon.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
        )
      )
    : null;

  const handleDelete = async () => {
    const result = await showConfirm(
      "Delete Coupon?",
      `Are you sure you want to delete coupon "${coupon.code}"? This action cannot be undone.`,
      "Yes, Delete it"
    );

    if (result.isConfirmed) {
      deleteCoupon(id, {
        onSuccess: () => navigate("/admin/coupons"),
      });
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-3 min-w-0">
        <button
          type="button"
          onClick={() => navigate("/admin/coupons")}
          className="hover:text-[#ff5e00] transition-colors shrink-0"
        >
          Coupons
        </button>
        <ChevronRight size={13} className="text-gray-400 shrink-0" />
        <span className="text-gray-900 truncate">{coupon.code}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight break-words">
              {coupon.code}
            </h1>
            <AdminStatusBadge
              status={isActive ? "active" : "expired"}
              label={isActive ? "Active" : "Expired"}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1 tabular-nums">
            Created on {formattedCreatedDate}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <AdminButton
            variant="secondary"
            size="md"
            icon={Edit}
            iconSize={14}
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit Coupon
          </AdminButton>
          <AdminButton
            variant="danger"
            size="md"
            icon={Trash2}
            iconSize={14}
            loading={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </AdminButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Discount Summary Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500 mb-1">
                Discount Value
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight tabular-nums">
                  {coupon.discountValue}% OFF
                </h2>
                <span className="text-xs font-medium text-gray-500">
                  Percentage off subtotal
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1.5">
                Applied automatically at checkout before taxes and platform fees.
              </p>
            </div>
            <div className="w-full sm:w-auto sm:min-w-[160px] bg-gray-50/80 border border-gray-200/80 rounded-lg px-4 py-3 shrink-0">
              <p className="text-[11px] font-medium text-gray-500 mb-0.5">
                Promo Code
              </p>
              <p className="text-base font-semibold text-[#ff5e00] tracking-wider break-all">
                {coupon.code}
              </p>
            </div>
          </div>

          {/* Conditions Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center gap-2.5 mb-5 pb-3.5 border-b border-gray-100">
              <SlidersHorizontal size={16} className="text-[#ff5e00] shrink-0" />
              <h3 className="text-base font-semibold text-gray-900">
                Conditions & Rules
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">
                  Min Order Value
                </p>
                <p className="text-lg font-semibold text-gray-900 tabular-nums">
                  ₹{(coupon.minOrderValue || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Required cart minimum
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">
                  Max Discount Cap
                </p>
                <p className="text-lg font-semibold text-gray-900 tabular-nums">
                  {coupon.maxDiscountCap
                    ? `₹${coupon.maxDiscountCap.toLocaleString("en-IN")}`
                    : "No limit"}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Maximum savings per order
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">
                  Usage Limit
                </p>
                <p className="text-lg font-semibold text-gray-900 tabular-nums">
                  {coupon.usageLimit
                    ? `${coupon.usageLimit.toLocaleString("en-IN")} uses`
                    : "Unlimited"}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Global redemption cap
                </p>
              </div>
            </div>
          </div>

          {/* Description & Terms Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center gap-2.5 mb-4 pb-3.5 border-b border-gray-100">
              <Info size={16} className="text-[#ff5e00] shrink-0" />
              <h3 className="text-base font-semibold text-gray-900">
                Description & Terms
              </h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-5 break-words">
              {coupon.description ||
                `Get ${coupon.discountValue}% off your order up to ₹${
                  coupon.maxDiscountCap || "unlimited"
                }.`}
            </p>
            <ul className="space-y-2.5 text-xs text-gray-600 pt-4 border-t border-gray-100">
              <li className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff5e00] shrink-0" />
                <span>Valid across all participating restaurants.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff5e00] shrink-0" />
                <span>Cannot be combined with other promotional offers.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 min-w-0">
          {/* Campaign Status */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-[#ff5e00] shrink-0" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Campaign Status
                </h3>
              </div>
              <AdminStatusBadge
                status={isActive ? "active" : "expired"}
                label={isActive ? "Live" : "Inactive"}
              />
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              {isActive
                ? "This coupon is currently active and eligible for user checkout redemptions."
                : "This promotion has ended or been deactivated and cannot be redeemed."}
            </p>
          </div>

          {/* Usage Analytics Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center gap-2.5 mb-5">
              <TrendingUp size={16} className="text-[#ff5e00] shrink-0" />
              <h3 className="text-sm font-semibold text-gray-900">
                Usage Analytics
              </h3>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-medium text-gray-500">
                    Global Redemptions
                  </span>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums">
                    {(coupon.usageCount || 0).toLocaleString("en-IN")} /{" "}
                    {coupon.usageLimit
                      ? coupon.usageLimit.toLocaleString("en-IN")
                      : "∞"}
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, usagePercent)}%` }}
                    className="h-full bg-[#ff5e00] rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-400">Capacity used</span>
                  <span className="text-xs font-semibold text-[#ff5e00] tabular-nums">
                    {Math.round(usagePercent)}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
                <div className="bg-gray-50/70 p-3 rounded-lg border border-gray-100 min-w-0">
                  <p className="text-xs font-medium text-gray-500 mb-1 truncate">
                    Total Savings
                  </p>
                  <p className="text-base font-semibold text-gray-900 tabular-nums break-words">
                    ₹
                    {Number(
                      coupon.stats?.totalRedeemedValue || 0
                    ).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-gray-50/70 p-3 rounded-lg border border-gray-100 min-w-0">
                  <p className="text-xs font-medium text-gray-500 mb-1 truncate">
                    Avg Order
                  </p>
                  <p className="text-base font-semibold text-gray-900 tabular-nums break-words">
                    ₹
                    {Number(coupon.stats?.avgOrderSize || 0).toLocaleString(
                      "en-IN",
                      { maximumFractionDigits: 0 }
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Validity Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center gap-2.5 mb-5">
              <Calendar size={16} className="text-[#ff5e00] shrink-0" />
              <h3 className="text-sm font-semibold text-gray-900">
                Validity Period
              </h3>
            </div>

            <div className="relative pl-6 space-y-6">
              <div className="absolute left-[4px] top-1.5 bottom-1.5 w-[2px] bg-gray-100" />

              <div className="relative">
                <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full border-2 border-white bg-[#ff5e00]" />
                <p className="text-xs font-medium text-[#ff5e00] mb-0.5">
                  Expires On
                </p>
                <p className="text-sm font-semibold text-gray-900 tabular-nums">
                  {formattedExpiryDate}
                </p>
                {daysLeft !== null && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 rounded-md text-xs font-medium text-[#ff5e00] mt-2 border border-orange-100">
                    <Clock size={12} />
                    <span>{daysLeft} days remaining</span>
                  </div>
                )}
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full border-2 border-white bg-gray-300" />
                <p className="text-xs font-medium text-gray-500 mb-0.5">
                  Created On
                </p>
                <p className="text-sm font-semibold text-gray-900 tabular-nums">
                  {formattedCreatedDate}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateCouponModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={coupon}
        isCreating={isUpdating}
        onCreate={(formData) => {
          updateCoupon(
            { id: coupon._id, couponData: formData },
            {
              onSuccess: () => {
                setIsEditModalOpen(false);
                refetch();
              },
            }
          );
        }}
      />
    </div>
  );
};

export default CouponDetails;
