import React, { useEffect } from "react";
import { showSuccess, showError } from "../../utils/alert";
import { useForm } from "react-hook-form";
import { ArrowLeft, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import authService from "../../services/auth.service";

const ForgotPasswordModal = ({ onClose }) => {
  const location = useLocation();
  const isPortalFont =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/restaurant");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const onSubmit = async (data) => {
    try {
      let role;
      if (location.pathname.startsWith("/restaurant")) role = "RESTAURANT";
      else if (location.pathname.startsWith("/admin")) role = "ADMIN";
      else role = "USER";

      await authService.forgotPassword({ email: data.email, role });
      onClose();
      showSuccess("Link Sent!", "Check your email to reset your password");
    } catch (error) {
      console.error("Forgot password error:", error);
      showError(
        "Request Failed",
        error.response?.data?.message || "Failed to send reset link"
      );
    }
  };

  const modalContent = (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gray-900/45 backdrop-blur-[2px] p-3 sm:p-4 ${
        isPortalFont ? "font-restaurant antialiased" : ""
      }`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-200/80 max-w-md w-full max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X size={18} />
        </button>

        <div className="text-center mb-6 pr-6 sm:pr-0">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
            Forgot Your Password?
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mt-1.5">
            Enter your registered email address to receive a password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="text-left">
            <label
              htmlFor="forgot-password-email"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="forgot-password-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Invalid email format",
                },
              })}
              className={`w-full h-11 px-3.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.email
                  ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/15"
                  : "border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15"
              }`}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-[#ff5e00] hover:bg-[#e05200] text-white font-medium rounded-lg transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <button
          type="button"
          className="mt-5 flex items-center justify-center gap-1.5 text-gray-500 hover:text-gray-800 w-full transition-colors py-1"
          onClick={onClose}
        >
          <ArrowLeft size={15} />
          <span className="text-xs sm:text-sm font-medium">Back to Login</span>
        </button>
      </div>
    </div>
  );

  return createPortal(
    modalContent,
    document.getElementById("modal-root") || document.body
  );
};

export default ForgotPasswordModal;
