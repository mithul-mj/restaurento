import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Phone,
  Mail,
  AlertCircle,
  XCircle,
} from "lucide-react";
import {
  useBookingDetails,
  useUpdateBookingStatus,
} from "../../hooks/useRestaurantBookings";
import Loader from "../../components/Loader";
import {
  formatDate,
  formatTime12Hour,
  isPastBooking,
} from "../../utils/timeUtils";
import { showToast, showConfirm } from "../../utils/alert";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";

const formatAmount = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: response, isLoading, isError } = useBookingDetails(id);
  const updateStatus = useUpdateBookingStatus();

  const handleCancel = async () => {
    const result = await showConfirm(
      "Cancel Booking?",
      "Are you sure you want to cancel this booking? This action cannot be undone.",
      "Yes, Cancel Booking"
    );

    if (result.isConfirmed) {
      try {
        await updateStatus.mutateAsync({ bookingId: id, status: "canceled" });
        showToast("Booking canceled successfully", "success");
      } catch (err) {
        showToast(
          err.response?.data?.message || "Failed to cancel booking",
          "error"
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  if (isError || !response?.data) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Booking Not Found"
        description="The booking you are looking for might have been removed or is unavailable."
        action={
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate("/restaurant/bookings")}
          >
            Back to Bookings
          </Button>
        }
      />
    );
  }

  const booking = response.data;
  const subtotal =
    booking.preOrderItems?.reduce(
      (acc, item) => acc + (item.priceAtBooking || 0) * (item.qty || 0),
      0
    ) || 0;
  const seatTotal = (booking.guests || 0) * (booking.slotPrice || 0);
  const tax = booking.tax || 0;
  const platformFee = booking.platformFee || 0;
  const couponDiscount = booking.appliedCoupon?.discountAmountApplied || 0;
  const offerDiscount = booking.appliedOffer?.discountValue || 0;
  const total =
    booking.totalAmount ??
    subtotal + seatTotal + tax + platformFee - couponDiscount - offerDiscount;

  const bookingRef = `#ORD-${booking._id?.slice(-6).toUpperCase() || "BOOKING"}`;
  const pastBooking = isPastBooking(booking);

  const renderStatusBadge = () => {
    if (booking.status === "checked-in") {
      return <StatusBadge status="checked-in" label="Checked In" />;
    }
    if (booking.status === "canceled") {
      return (
        <StatusBadge
          status="canceled"
          label={
            booking.canceledBy === "RESTAURANT"
              ? "Canceled by you"
              : "Canceled by customer"
          }
        />
      );
    }
    if (pastBooking) {
      return <StatusBadge status="completed" label="Completed" />;
    }
    return <StatusBadge status="confirmed" label="Confirmed" />;
  };

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-gray-500"
          >
            <button
              type="button"
              onClick={() => navigate("/restaurant/bookings")}
              className="hover:text-gray-900 transition-colors"
            >
              Bookings
            </button>
            <ChevronRight size={13} className="text-gray-400" />
            <span className="text-gray-900 truncate">{bookingRef}</span>
          </nav>
        }
        title={booking.userId?.fullName || "Guest Reservation"}
        subtitle={`Reservation ${bookingRef}`}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            {renderStatusBadge()}
            {booking.status === "approved" && !pastBooking && (
              <Button
                variant="danger-soft"
                size="md"
                icon={XCircle}
                loading={updateStatus.isPending}
                onClick={handleCancel}
              >
                {updateStatus.isPending ? "Canceling..." : "Cancel Booking"}
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          <Card title="Customer Details">
            <div className="space-y-3 text-sm">
              {booking.userId?.phone && (
                <div className="flex items-center gap-3 text-gray-700 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Phone size={15} />
                  </div>
                  <span className="font-medium break-all">
                    {booking.userId.phone}
                  </span>
                </div>
              )}
              {booking.userId?.email && (
                <div className="flex items-center gap-3 text-gray-700 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Mail size={15} />
                  </div>
                  <span className="font-medium break-all">
                    {booking.userId.email}
                  </span>
                </div>
              )}
              {!booking.userId?.phone && !booking.userId?.email && (
                <p className="text-xs text-gray-500">
                  No contact details available.
                </p>
              )}
            </div>
          </Card>

          <Card title="Booking Summary">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">Date</span>
                <span className="font-medium text-gray-900 text-right tabular-nums">
                  {formatDate(booking.bookingDate, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">Time Slot</span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {formatTime12Hour(booking.slotTime)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">Party Size</span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {booking.guests}{" "}
                  {booking.guests === 1 ? "Person" : "People"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">Seat Rate</span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {formatAmount(booking.slotPrice)}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 min-w-0">
          <Card title="Pre-ordered Items & Payment" noPadding>
            {booking.preOrderItems?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-xs font-medium text-gray-500">
                      <th className="px-5 py-3">Item</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-5 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {booking.preOrderItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-gray-900">
                              {item.name}
                            </span>
                            {item.dietaryPreference === "non-veg" ? (
                              <span className="text-red-600 text-[10px] font-semibold border border-red-200 bg-red-50 px-1.5 py-0.5 rounded">
                                NON-VEG
                              </span>
                            ) : (
                              <span className="text-emerald-700 text-[10px] font-semibold border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 rounded">
                                VEG
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center text-gray-600 tabular-nums">
                          {item.qty}
                        </td>
                        <td className="px-4 py-3.5 text-right text-gray-600 tabular-nums whitespace-nowrap">
                          {formatAmount(item.priceAtBooking)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold text-gray-900 tabular-nums whitespace-nowrap">
                          {formatAmount(
                            (item.priceAtBooking || 0) * (item.qty || 0)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-10 text-center text-xs text-gray-500">
                No food items pre-ordered with this reservation.
              </div>
            )}

            <div className="p-5 space-y-2.5 border-t border-gray-100 bg-gray-50/50 text-xs sm:text-sm">
              <div className="flex justify-between items-center text-gray-600">
                <span>
                  Booking Fee ({booking.guests} × ₹{booking.slotPrice || 0})
                </span>
                <span className="tabular-nums font-medium text-gray-900">
                  {formatAmount(seatTotal)}
                </span>
              </div>
              <div className="flex justify-between items-center text-gray-600">
                <span>Food Subtotal</span>
                <span className="tabular-nums font-medium text-gray-900">
                  {formatAmount(subtotal)}
                </span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between items-center text-gray-600">
                  <span>Taxes</span>
                  <span className="tabular-nums font-medium text-gray-900">
                    {formatAmount(tax)}
                  </span>
                </div>
              )}
              {platformFee > 0 && (
                <div className="flex justify-between items-center text-gray-600">
                  <span>Platform Fee</span>
                  <span className="tabular-nums font-medium text-gray-900">
                    {formatAmount(platformFee)}
                  </span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between items-center text-emerald-600">
                  <span>
                    Coupon Discount
                    {booking.appliedCoupon?.code
                      ? ` (${booking.appliedCoupon.code})`
                      : ""}
                  </span>
                  <span className="tabular-nums font-medium">
                    -{formatAmount(couponDiscount)}
                  </span>
                </div>
              )}
              {offerDiscount > 0 && (
                <div className="flex justify-between items-center text-emerald-600">
                  <span>Restaurant Offer Discount</span>
                  <span className="tabular-nums font-medium">
                    -{formatAmount(offerDiscount)}
                  </span>
                </div>
              )}
              <div className="pt-3 mt-1 border-t border-dashed border-gray-200 flex justify-between items-center">
                <span className="font-semibold text-gray-900">
                  Total Payable
                </span>
                <span className="text-lg sm:text-xl font-semibold text-gray-900 tabular-nums">
                  {formatAmount(total)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
};

export default BookingDetails;
