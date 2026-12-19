import React from "react";
import { CheckCircle, RefreshCw, XCircle } from "lucide-react";
import { formatDate, formatTime12Hour } from "../../utils/timeUtils";
import Card from "../ui/Card";
import StatusBadge from "../ui/StatusBadge";
import Button from "../ui/Button";
import Loader from "../Loader";

const formatAmount = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const VerifyResult = ({ scanResult, error, isVerifying, reset }) => {
  if (isVerifying) {
    return (
      <div className="max-w-lg mx-auto">
        <Card className="py-16 text-center">
          <Loader size="medium" text="Validating ticket..." showText={true} />
        </Card>
      </div>
    );
  }

  if (scanResult) {
    const preOrderItems = scanResult.preOrders || [];
    const subtotal = preOrderItems.reduce(
      (acc, item) => acc + (item.priceAtBooking || 0) * (item.qty || 0),
      0
    );
    const seatTotal = (scanResult.guests || 0) * (scanResult.slotPrice || 0);
    const taxesAndFees =
      Number(scanResult.tax || 0) + Number(scanResult.platformFee || 0);
    const total =
      scanResult.totalAmount ?? subtotal + seatTotal + taxesAndFees;

    return (
      <div className="max-w-xl mx-auto animate-in fade-in duration-300">
        <Card noPadding>
          <div className="px-5 py-4 bg-emerald-50/60 border-b border-emerald-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-gray-900 truncate">
                  Check-in Verified
                </h2>
                <p className="text-xs text-emerald-700">
                  Authentic reservation confirmed
                </p>
              </div>
            </div>
            <StatusBadge status="verified" label="Verified" />
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-gray-100">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Lead Guest</p>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mt-0.5 truncate">
                  {scanResult.name || "Guest"}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 break-all">
                  {scanResult.email || "N/A"}
                </p>
              </div>
              <div className="pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-gray-100 sm:pl-5 min-w-0">
                <p className="text-xs font-medium text-gray-500">Schedule</p>
                <p className="text-sm sm:text-base font-semibold text-gray-900 mt-0.5 tabular-nums">
                  {scanResult.bookingDate
                    ? formatDate(scanResult.bookingDate, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A"}
                </p>
                <p className="text-xs font-medium text-[#ff5e00] mt-0.5 tabular-nums">
                  {scanResult.slotTime !== undefined
                    ? formatTime12Hour(scanResult.slotTime)
                    : "N/A"}{" "}
                  · {scanResult.guests || 0} Guests
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-500">
                Pre-ordered Items
              </p>
              {preOrderItems.length > 0 ? (
                <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
                  {preOrderItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center px-3.5 py-2.5 text-sm gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[#ff5e00] font-semibold text-xs bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded tabular-nums shrink-0">
                          ×{item.qty}
                        </span>
                        <span className="text-gray-800 font-medium truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-gray-900 font-semibold tabular-nums shrink-0">
                        {formatAmount((item.priceAtBooking || 0) * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 py-4 text-center bg-gray-50/70 rounded-lg border border-dashed border-gray-200">
                  No pre-ordered menu items
                </p>
              )}
            </div>

            <div className="bg-gray-50/70 border border-gray-100 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Seat Reservation Fee</span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {formatAmount(seatTotal)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Taxes & Platform Fee</span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {formatAmount(taxesAndFees)}
                </span>
              </div>
              {scanResult.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>
                    Discount
                    {scanResult.couponCode
                      ? ` (${scanResult.couponCode})`
                      : ""}
                  </span>
                  <span className="font-medium tabular-nums">
                    -{formatAmount(scanResult.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2.5 border-t border-gray-200 text-sm">
                <span className="font-semibold text-gray-900">
                  Total Paid
                </span>
                <span className="text-lg font-semibold text-gray-900 tabular-nums">
                  {formatAmount(total)}
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              icon={RefreshCw}
              onClick={reset}
              className="w-full"
            >
              Scan Next Reservation
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto animate-in fade-in duration-300">
        <Card className="text-center py-8">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
            <XCircle size={24} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            Invalid Ticket
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-6 max-w-xs mx-auto">
            {error}
          </p>
          <Button
            type="button"
            variant="danger"
            size="lg"
            onClick={reset}
            className="w-full"
          >
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  return null;
};

export default VerifyResult;
