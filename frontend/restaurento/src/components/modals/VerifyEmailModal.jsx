import React, { useRef, useState, useEffect } from "react";
import { showToast, showError } from "../../utils/alert";
import { ArrowLeft, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import authService from "../../services/auth.service.js";

const VerifyEmailModal = ({ email, onClose, onVerify }) => {
  const location = useLocation();
  const isPortalFont = location.pathname.startsWith("/restaurant");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);
  const [localError, setLocalError] = useState("");
  const [timeLeft, setTimeLeft] = useState(120);
  const [isResending, setIsResending] = useState(false);
  const [endTime, setEndTime] = useState(Date.now() + 120000);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        setTimeLeft(0);
        clearInterval(timer);
      } else {
        setTimeLeft(Math.ceil(difference / 1000));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = Math.floor(timeLeft % 60);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setValue("otp", newOtp.join(""));

    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (
      e.key === "Backspace" &&
      !otp[index] &&
      index > 0 &&
      inputRefs.current[index - 1]
    ) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).split("");
    const newOtp = [...otp];

    pastedData.forEach((char, index) => {
      if (index < 6 && !isNaN(char)) {
        newOtp[index] = char;
      }
    });

    setOtp(newOtp);
    setValue("otp", newOtp.join(""));

    const nextIndex = Math.min(pastedData.length, 5);
    if (inputRefs.current[nextIndex]) {
      inputRefs.current[nextIndex].focus();
    }
  };

  const handleResendOtp = async () => {
    if (isResending || timeLeft > 0) return;
    setIsResending(true);
    try {
      await authService.resendOtp({ email });
      setTimeLeft(120);
      setEndTime(Date.now() + 120000);
      showToast("OTP Resent Successfully", "success");
    } catch (err) {
      showError(
        "Resend Failed",
        err.response?.data?.message || "Failed to resend verification code"
      );
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = (data) => {
    setLocalError("");
    if ((data.otp || "").length !== 6) {
      setLocalError("Please enter a complete 6-digit code");
      return;
    }
    onVerify(data.otp);
  };

  const modalContent = (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-gray-900/45 backdrop-blur-[2px] ${
        isPortalFont ? "font-restaurant antialiased" : ""
      }`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 w-full max-w-[440px] max-h-[90vh] overflow-y-auto shadow-xl relative animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X size={18} />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight mb-1.5">
            Verify Your Email
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm">
            We've sent a 6-digit code to{" "}
            <span className="font-medium text-gray-800 break-all">{email}</span>
          </p>
          <p className="text-gray-500 text-xs sm:text-sm mt-2">
            Didn't receive code?{" "}
            {timeLeft === 0 ? (
              <button
                type="button"
                disabled={isResending}
                onClick={handleResendOtp}
                className="font-medium text-[#ff5e00] hover:underline disabled:opacity-50"
              >
                {isResending ? "Sending..." : "Resend OTP"}
              </button>
            ) : (
              <span className="font-medium text-gray-700 tabular-nums">
                Resend in {minutes}:{seconds.toString().padStart(2, "0")}
              </span>
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex justify-center gap-1.5 sm:gap-2.5">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                aria-label={`Verification digit ${index + 1}`}
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                className="w-10 h-11 min-[360px]:w-11 min-[360px]:h-12 sm:w-12 sm:h-12 border border-gray-200 rounded-lg text-center text-lg sm:text-xl font-semibold text-gray-900 focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 outline-none transition-colors bg-white tabular-nums"
                autoFocus={index === 0}
              />
            ))}
          </div>

          <input type="hidden" {...register("otp", { required: true })} />

          {(errors.otp || localError) && (
            <p className="text-red-500 text-center text-xs sm:text-sm">
              {localError || "Please enter the verification code"}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-[#ff5e00] hover:bg-[#e05200] text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Verifying..." : "Verify"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 transition-colors text-xs sm:text-sm font-medium"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(
    modalContent,
    document.getElementById("modal-root") || document.body
  );
};

export default VerifyEmailModal;
