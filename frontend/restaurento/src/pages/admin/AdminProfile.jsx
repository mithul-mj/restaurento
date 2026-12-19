import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import authService from "../../services/auth.service";
import { showToast, showConfirm, showError } from "../../utils/alert";
import { logout } from "../../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  KeyRound,
  LogOut,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminCard from "../../components/admin/ui/AdminCard";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminButton from "../../components/admin/ui/AdminButton";

const AdminProfile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const handleCopyEmail = async () => {
    if (!user?.email) return;
    try {
      await navigator.clipboard.writeText(user.email);
      setCopiedEmail(true);
      showToast("Email copied to clipboard", "success");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast("Could not copy email", "error");
    }
  };

  const handleLogout = () => {
    showConfirm("Logout?", "Are you sure you want to log out?").then(
      async (result) => {
        if (result.isConfirmed) {
          await authService.logout("ADMIN");
          dispatch(logout());
          navigate("/admin/login");
          showToast("Logged out successfully");
        }
      }
    );
  };

  const handleChangePassword = async () => {
    const result = await showConfirm(
      "Reset Password?",
      `We will send a password reset link to ${user?.email}`,
      "Yes, Send Link"
    );

    if (result.isConfirmed) {
      try {
        setIsSendingReset(true);
        await authService.forgotPassword({
          email: user?.email,
          role: "ADMIN",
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

  const displayInitial = (user?.fullName || user?.email || "A")
    .charAt(0)
    .toUpperCase();
  const accountId = user?._id ? `#${user._id.slice(-8).toUpperCase()}` : "ADMIN";

  return (
    <>
      <AdminPageHeader
        title="Profile"
        subtitle="Manage your administrator account details, security, and active session."
      />

      <div className="space-y-6">
        {/* Identity & Account Details */}
        <AdminCard noPadding>
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-[#fff5eb] border border-orange-100 flex items-center justify-center text-[#ff5e00] text-xl font-semibold shrink-0">
                {displayInitial}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                    {user?.fullName || "Administrator"}
                  </h2>
                  <AdminStatusBadge status="active" label="Active Session" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Platform Super Administrator · Full Access
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-medium text-gray-500 inline-flex items-center gap-1.5">
                  <Mail size={13} className="text-gray-400" />
                  Email Address
                </span>
                {user?.email && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy admin email"
                    className="text-xs font-medium text-gray-500 hover:text-[#ff5e00] inline-flex items-center gap-1 transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={12} className="text-emerald-600" />
                        <span className="text-emerald-600">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="text-sm font-medium text-gray-900 break-all">
                {user?.email || "Not available"}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50/70 border border-gray-100 min-w-0">
              <span className="text-xs font-medium text-gray-500 block mb-1">
                Account Role & ID
              </span>
              <p className="text-sm font-medium text-gray-900">
                {user?.role || "ADMIN"}{" "}
                <span className="text-gray-400 font-normal tabular-nums ml-1">
                  {accountId}
                </span>
              </p>
            </div>
          </div>
        </AdminCard>

        {/* Security & Session Controls */}
        <AdminCard
          title="Security & Session"
          subtitle="Manage password recovery and sign out of the admin console"
          icon={ShieldCheck}
          noPadding
        >
          <div className="divide-y divide-gray-100">
            <div className="p-5 sm:p-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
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
                      {user?.email || "your email"}
                    </span>
                    .
                  </p>
                </div>
              </div>
              <AdminButton
                variant="secondary"
                size="md"
                loading={isSendingReset}
                onClick={handleChangePassword}
                className="shrink-0"
              >
                {isSendingReset ? "Sending..." : "Reset Password"}
              </AdminButton>
            </div>

            <div className="p-5 sm:p-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 bg-gray-50/40">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
                  <LogOut size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">Sign Out</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    End your current session and clear admin auth cookies.
                  </p>
                </div>
              </div>
              <AdminButton
                variant="danger-soft"
                size="md"
                onClick={handleLogout}
                className="shrink-0"
              >
                Log Out
              </AdminButton>
            </div>
          </div>
        </AdminCard>
      </div>
    </>
  );
};

export default AdminProfile;
