import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import AuthLayout from "../../components/layouts/AuthLayout";
import { useDispatch } from "react-redux";
import authService from "../../services/auth.service";
import { setCredentials } from "../../redux/slices/authSlice";
import { GoogleLogin } from "@react-oauth/google";
import ForgotPasswordModal from "../../components/modals/ForgotPasswordModal";

import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../../schemas/authSchema";

const RestaurantLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const [serverError, setServerError] = useState("");
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    try {
      setServerError("");
      const response = await authService.login(data, "RESTAURANT");

      dispatch(
        setCredentials({
          user: response.data.user,
          role: "RESTAURANT",
        })
      );
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed. Please try again.";
      setServerError(message);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setServerError("");
      const response = await authService.googleLogin(
        credentialResponse.credential,
        "RESTAURANT"
      );
      dispatch(
        setCredentials({
          user: response.data.user,
          role: "RESTAURANT",
        })
      );
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Google login failed. Please try again."
      );
    }
  };

  return (
    <div className="font-restaurant antialiased">
      <AuthLayout
        title="Restaurant Partner Login"
        subtitle="Manage your restaurant, bookings, and menu from one place."
        image="https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1974&auto=format&fit=crop"
      >
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
            {serverError}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label
              htmlFor="restaurant-email"
              className="block text-sm font-medium text-white md:text-gray-700 mb-1.5"
            >
              Restaurant Email
            </label>
            <input
              id="restaurant-email"
              type="email"
              autoComplete="email"
              className={`w-full h-11 px-3.5 rounded-lg border focus:outline-none focus:ring-2 transition-colors ${
                errors.email
                  ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/15"
                  : "border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15"
              } text-gray-900 placeholder-gray-400 text-sm`}
              placeholder="Enter restaurant email"
              {...register("email")}
            />
            {errors.email && (
              <span className="text-red-400 md:text-red-500 text-xs mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label
              htmlFor="restaurant-password"
              className="block text-sm font-medium text-white md:text-gray-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="restaurant-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className={`w-full h-11 px-3.5 pr-11 rounded-lg border focus:outline-none focus:ring-2 transition-colors ${
                  errors.password
                    ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/15"
                    : "border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15"
                } text-gray-900 placeholder-gray-400 text-sm`}
                placeholder="Enter password"
                {...register("password")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-md"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <span className="text-red-400 md:text-red-500 text-xs mt-1 block">
                {errors.password.message}
              </span>
            )}
            <div className="flex justify-end mt-2">
              <button
                type="button"
                onClick={() => setShowForgotPasswordModal(true)}
                className="text-orange-300 md:text-[#ff5e00] text-xs font-medium hover:underline py-2 px-1 -my-2"
              >
                Forgot Password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-[#ff5e00] hover:bg-[#e05200] text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="h-px bg-gray-300/40 md:bg-gray-200 flex-1" />
          <span className="text-gray-300 md:text-gray-400 text-xs font-medium">
            OR
          </span>
          <div className="h-px bg-gray-300/40 md:bg-gray-200 flex-1" />
        </div>

        <div className="flex justify-center overflow-hidden">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setServerError("Google login failed")}
            theme="outline"
            size="large"
            width="320"
            text="continue_with"
            shape="rectangular"
          />
        </div>

        <p className="text-center mt-8 text-sm text-gray-300 md:text-gray-500">
          Partner with us?{" "}
          <Link
            to="/restaurant/signup"
            className="text-[#ff5e00] font-medium hover:underline"
          >
            Register your Restaurant
          </Link>
        </p>
        {showForgotPasswordModal && (
          <ForgotPasswordModal
            onClose={() => setShowForgotPasswordModal(false)}
          />
        )}
      </AuthLayout>
    </div>
  );
};

export default RestaurantLogin;
