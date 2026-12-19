import React from "react";
import {
  Calendar,
  User,
  Store,
  DollarSign,
  Tag,
  Clock,
} from "lucide-react";
import dayjs from "dayjs";
import { useTransactionDetails } from "../../../hooks/usePayments";
import { formatTime12Hour } from "../../../utils/timeUtils";
import AdminStatusBadge from "../ui/AdminStatusBadge";
import AdminModal from "../ui/AdminModal";
import AdminButton from "../ui/AdminButton";

const TransactionDetailsModal = ({ isOpen, onClose, transactionId }) => {
  const { data: transactionRes, isLoading } =
    useTransactionDetails(transactionId);
  const transaction =
    transactionRes?.data ?? (transactionRes?._id ? transactionRes : null);

  const formatCurrency = (val) =>
    Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

  const itemsTotal =
    transaction?.preOrderItems?.reduce(
      (sum, item) => sum + (item.qty || 0) * (item.priceAtBooking || 0),
      0
    ) || 0;

  const displayCode = transaction?.razorpayPaymentId
    ? `#${transaction.razorpayPaymentId.slice(-6).toUpperCase()}`
    : `#${transactionId?.slice(-6).toUpperCase()}`;

  const isPaid = transaction?.status !== "canceled";

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={`Transaction ${displayCode}`}
      subtitle="Booking receipt and fee breakdown"
      badge={
        transaction ? (
          <AdminStatusBadge
            status={isPaid ? "paid" : "refund"}
            label={isPaid ? "Paid" : "Refunded"}
          />
        ) : null
      }
      footer={
        <div className="flex justify-end">
          <AdminButton variant="secondary" size="md" onClick={onClose}>
            Close
          </AdminButton>
        </div>
      }
    >
      <div className="p-5 sm:p-6 space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3.5 bg-gray-100 rounded w-1/4" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : transaction ? (
          <>
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  <User size={13} className="shrink-0" />
                  <span className="text-xs font-medium text-gray-500">
                    Customer
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 break-words">
                  {transaction.userId?.fullName || "Guest"}
                </p>
                <p className="text-xs text-gray-500 break-all mt-0.5">
                  {transaction.userId?.email}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  <Store size={13} className="shrink-0" />
                  <span className="text-xs font-medium text-gray-500">
                    Restaurant
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 break-words">
                  {transaction.restaurantId?.restaurantName ||
                    "Archived Restaurant"}
                </p>
                <p className="text-xs text-gray-500 break-words mt-0.5 line-clamp-2">
                  {transaction.restaurantId?.address}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  <Calendar size={13} className="shrink-0" />
                  <span className="text-xs font-medium text-gray-500">
                    Booking Date & Slot
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 tabular-nums">
                  {dayjs(transaction.bookingDate).format("DD MMM YYYY")}
                </p>
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5 tabular-nums">
                  <Clock size={12} className="shrink-0 text-gray-400" />
                  <span>
                    {typeof transaction.slotTime === "number"
                      ? formatTime12Hour(transaction.slotTime)
                      : transaction.slotTime || "N/A"}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  <DollarSign size={13} className="shrink-0" />
                  <span className="text-xs font-medium text-gray-500">
                    Payment Reference
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {transaction.razorpayPaymentId
                    ? "Razorpay Checkout"
                    : "Refunded / Wallet"}
                </p>
                {transaction.razorpayPaymentId && (
                  <p className="text-xs text-gray-500 break-all mt-0.5 font-mono">
                    {transaction.razorpayPaymentId}
                  </p>
                )}
              </div>
            </div>

            {/* Ordered Items */}
            {transaction.preOrderItems?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
                  Ordered Items
                </h4>
                <div className="rounded-xl border border-gray-200/80 divide-y divide-gray-100 overflow-hidden">
                  {transaction.preOrderItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-3 flex justify-between items-center gap-3 bg-white"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-md bg-gray-50 border border-gray-200/70 flex items-center justify-center text-xs font-semibold text-gray-700 shrink-0 tabular-nums">
                          {item.qty}×
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 break-words">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500 tabular-nums">
                            ₹{formatCurrency(item.priceAtBooking)} each
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 shrink-0 tabular-nums">
                        ₹
                        {formatCurrency(
                          (item.qty || 0) * (item.priceAtBooking || 0)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Breakdown */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
                Financial Breakdown
              </h4>
              <div className="bg-white rounded-xl border border-gray-200/80 p-4 space-y-3">
                <div className="flex justify-between text-sm gap-4">
                  <span className="text-gray-500">
                    Slot Fee ({transaction.guests || 0} guests)
                  </span>
                  <span className="text-gray-900 font-medium tabular-nums shrink-0">
                    ₹
                    {formatCurrency(
                      (transaction.slotPrice || 0) * (transaction.guests || 0)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm gap-4">
                  <span className="text-gray-500">Pre-ordered Items</span>
                  <span className="text-gray-900 font-medium tabular-nums shrink-0">
                    ₹{formatCurrency(itemsTotal)}
                  </span>
                </div>

                {transaction.appliedCoupon?.discountAmountApplied > 0 && (
                  <div className="flex justify-between text-sm gap-4 text-[#ff5e00]">
                    <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
                      <Tag size={13} className="shrink-0" />
                      <span className="truncate">
                        Coupon ({transaction.appliedCoupon.code})
                      </span>
                    </span>
                    <span className="font-medium tabular-nums shrink-0">
                      -₹
                      {formatCurrency(
                        transaction.appliedCoupon.discountAmountApplied
                      )}
                    </span>
                  </div>
                )}

                <div className="h-px bg-gray-100" />

                <div className="flex justify-between text-sm gap-4">
                  <span className="text-gray-500">Tax</span>
                  <span className="text-gray-900 font-medium tabular-nums shrink-0">
                    ₹{formatCurrency(transaction.tax || 0)}
                  </span>
                </div>

                <div className="flex justify-between text-sm gap-4">
                  <span className="text-gray-500">Platform Commission</span>
                  <span className="text-[#ff5e00] font-medium tabular-nums shrink-0">
                    ₹{formatCurrency(transaction.platformFee || 0)}
                  </span>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-gray-900">
                    Final Amount
                  </span>
                  <span className="text-lg font-semibold text-gray-900 tabular-nums">
                    ₹{formatCurrency(transaction.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-gray-900">
              Transaction not found
            </p>
            <p className="text-xs text-gray-500 mt-1">
              The details for this transaction are unavailable.
            </p>
          </div>
        )}
      </div>
    </AdminModal>
  );
};

export default TransactionDetailsModal;
