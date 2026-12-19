import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import {
  showConfirm,
  showToast,
  showError,
  showScheduleClosure,
} from "../../utils/alert";
import authService from "../../services/auth.service";
import restaurantService from "../../services/restaurant.service";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../../components/Loader";
import {
  Store,
  Mail,
  KeyRound,
  LogOut,
  ShieldCheck,
  Copy,
  Check,
  Clock,
  Pencil,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";

const RestaurantSettings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isClosed, setIsClosed] = useState(false);
  const [closedTill, setClosedTill] = useState(null);
  const [email, setEmail] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await restaurantService.getProfile();
        if (res.success && res.restaurant) {
          setIsClosed(res.restaurant.isTemporaryClosed || false);
          setClosedTill(res.restaurant.closedTill || null);
          setEmail(res.restaurant.email || "");
          setRestaurantName(res.restaurant.restaurantName || "");
        }
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleCopyEmail = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      showToast("Email copied to clipboard", "success");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast("Could not copy email", "error");
    }
  };

  const handleToggleClosed = async () => {
    if (!isClosed) {
      const { value: formValues } = await showScheduleClosure();
      if (formValues) {
        setIsUpdatingStatus(true);
        try {
          const res = await restaurantService.updateSettings({
            isTemporaryClosed: true,
            closedTill: formValues.closedTill,
            shouldCancelBookings: formValues.shouldCancelBookings,
          });
          if (res.success) {
            setIsClosed(true);
            setClosedTill(formValues.closedTill);
            showToast("Restaurant scheduled for closure", "success");
          }
        } catch (error) {
          showToast(
            error.response?.data?.message || "Action failed",
            "error"
          );
        } finally {
          setIsUpdatingStatus(false);
        }
      }
    } else {
      const result = await showConfirm(
        "Resume Business?",
        "Are you sure you want to re-open the restaurant for new bookings?",
        "Yes, Re-open"
      );

      if (result.isConfirmed) {
        setIsUpdatingStatus(true);
        try {
          const res = await restaurantService.updateSettings({
            isTemporaryClosed: false,
          });
          if (res.success) {
            setIsClosed(false);
            setClosedTill(null);
            showToast("Restaurant is now active", "success");
          }
        } catch {
          showToast("Failed to update status", "error");
        } finally {
          setIsUpdatingStatus(false);
        }
      }
    }
  };

  const handleLogout = async () => {
    const result = await showConfirm(
      "Log Out?",
      "Are you sure you want to log out of your restaurant portal?",
      "Yes, Log Out"
    );
    if (result.isConfirmed) {
      try {
        await authService.logout("RESTAURANT");
        showToast("Logged out successfully", "success");
      } catch (error) {
        console.error("Logout failed", error);
      } finally {
        dispatch(logout());
        navigate("/restaurant/login");
      }
    }
  };

  const handleChangePassword = async () => {
    if (!email || isSendingReset) return;
    const result = await showConfirm(
      "Reset Password?",
      `We will send a password reset link to ${email}`,
      "Yes, Send Link"
    );

    if (result.isConfirmed) {
      try {
        setIsSendingReset(true);
        await authService.forgotPassword({
          email,
          role: "RESTAURANT",
        });
        showToast("Reset link sent to your email", "success");
      } catch (error) {
        showError(
          "Error",
          error.response?.data?.message || "Failed to send reset link"
        );
      } finally {
        setIsSendingReset(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage restaurant availability, profile details, security, and session."
      />

      <div className="space-y-6">
        {/* Availability Control */}
        <Card
          title="Business Availability Control"
          subtitle="Temporarily pause incoming reservations or re-open for bookings"
          icon={Clock}
          headerRight={
            <StatusBadge
              status={isClosed ? "closed" : "open"}
              label={isClosed ? "Temporarily Closed" : "Open for Bookings"}
            />
          }
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              {isClosed && closedTill ? (
                <div className="inline-flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 bg-amber-50/60 px-4 py-3 rounded-lg border border-amber-200/70">
                  <div>
                    <span className="text-[11px] font-medium text-amber-700 block">
                      Scheduled Re-opening Date
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {new Date(closedTill).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="hidden sm:block w-px h-7 bg-amber-200/70" />
                  <div>
                    <span className="text-[11px] font-medium text-amber-700 block">
                      Re-opening Time
                    </span>
                    <span className="text-sm font-semibold text-gray-900 tabular-nums">
                      {new Date(closedTill).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-gray-500 max-w-2xl leading-relaxed">
                  Pause new reservations during maintenance, holidays, or peak
                  service. Bookings automatically resume after your scheduled
                  re-opening time.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
              <span className="text-xs font-medium text-gray-600">
                Temporary Closure: {isClosed ? "On" : "Off"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isClosed}
                aria-label="Toggle temporary closure"
                onClick={handleToggleClosed}
                disabled={isUpdatingStatus}
                className={`relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/20 disabled:opacity-50 ${
                  isClosed ? "bg-[#ff5e00]" : "bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    isClosed ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        {/* Account & Restaurant Profile Settings */}
        <Card
          title="Restaurant & Account Settings"
          subtitle="Manage your public listing, registered contact, and active session"
          icon={ShieldCheck}
          noPadding
        >
          <div className="divide-y divide-gray-100">
            {/* Edit Restaurant Details */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-[#ff5e00] shrink-0">
                  <Store size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    Restaurant Listing & Schedule
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {restaurantName
                      ? `Update ${restaurantName}'s opening hours, seating, rates, and photos.`
                      : "Update opening hours, seating capacity, slot prices, and photos."}
                  </p>
                </div>
              </div>
              <Link
                to="/restaurant/edit-restaurant"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shrink-0 whitespace-nowrap self-start sm:self-center"
              >
                <Pencil size={14} />
                <span>Edit Details</span>
              </Link>
            </div>

            {/* Registered Email */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 shrink-0">
                  <Mail size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    Registered Email
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 break-all">
                    {email || "Not available"}
                  </p>
                </div>
              </div>
              {email && (
                <Button
                  variant="secondary"
                  size="md"
                  icon={copiedEmail ? Check : Copy}
                  onClick={handleCopyEmail}
                  className={`self-start sm:self-center shrink-0 ${
                    copiedEmail ? "text-emerald-600 border-emerald-200" : ""
                  }`}
                >
                  {copiedEmail ? "Copied" : "Copy Email"}
                </Button>
              )}
            </div>

            {/* Password Reset */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 shrink-0">
                  <KeyRound size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    Password Reset
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 break-words">
                    Send a secure password reset link to{" "}
                    <span className="text-gray-700 font-medium">
                      {email || "your registered email"}
                    </span>
                    .
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="md"
                loading={isSendingReset}
                disabled={!email}
                onClick={handleChangePassword}
                className="self-start sm:self-center shrink-0"
              >
                {isSendingReset ? "Sending..." : "Reset Password"}
              </Button>
            </div>

            {/* Log Out */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/40">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
                  <LogOut size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">Sign Out</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    End your current restaurant session and return to login.
                  </p>
                </div>
              </div>
              <Button
                variant="danger-soft"
                size="md"
                onClick={handleLogout}
                className="self-start sm:self-center shrink-0"
              >
                Log Out
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default RestaurantSettings;
