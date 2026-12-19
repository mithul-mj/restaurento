import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import AuthLayout from '../../components/layouts/AuthLayout';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth.service';
import { setCredentials } from '../../redux/slices/authSlice';
import ForgotPasswordModal from "../../components/modals/ForgotPasswordModal";

import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../../schemas/authSchema";

const AdminLogin = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = async (data) => {
        try {
            setServerError("");
            const response = await authService.login(data, 'ADMIN');


            dispatch(setCredentials({
                user: response.data.user,
                role: 'ADMIN'
            }));

            navigate('/admin/dashboard');
        } catch (error) {
            const message = error.response?.data?.message || "Login failed.";
            setServerError(message);
        }
    };

    return (
        <div className="font-admin antialiased">
            <AuthLayout
                title="Administrator Login"
                subtitle="Enter your credentials to access the admin portal."
                image="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop"
                reverse={true}
            >
                {serverError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                        {serverError}
                    </div>
                )}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label htmlFor="admin-email" className="block text-sm font-medium text-white md:text-gray-700 mb-1.5">Admin Email</label>
                        <input
                            id="admin-email"
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            className={`w-full h-11 px-3.5 rounded-lg border focus:outline-none focus:ring-2 transition-colors
                            ${errors.email ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/15' : 'border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15'}
                            text-gray-900 placeholder-gray-400 text-sm`}
                            {...register("email")}
                        />
                        {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
                    </div>

                    <div>
                        <label htmlFor="admin-password" className="block text-sm font-medium text-white md:text-gray-700 mb-1.5">Password</label>
                        <div className="relative">
                            <input
                                id="admin-password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className={`w-full h-11 px-3.5 rounded-lg border focus:outline-none focus:ring-2 transition-colors pr-11
                                ${errors.password ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/15' : 'border-gray-200 bg-white focus:border-[#ff5e00] focus:ring-[#ff5e00]/15'}
                                text-gray-900 placeholder-gray-400 text-sm`}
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
                        {errors.password && <span className="text-red-500 text-xs mt-1 block">{errors.password.message}</span>}
                    </div>

                    <div className="flex justify-end items-center">
                        <button type="button" onClick={() => setShowForgotPasswordModal(true)} className="text-orange-300 md:text-[#ff5e00] text-xs font-medium hover:underline py-2 px-1 -my-2">
                            Forgot Password?
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-11 bg-[#ff5e00] hover:bg-[#e05200] text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Signing In..." : "Sign In"}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-xs text-gray-400">© {new Date().getFullYear()} Restaurento. All rights reserved.</p>
                </div>
                {showForgotPasswordModal && (
                    <ForgotPasswordModal
                        onClose={() => setShowForgotPasswordModal(false)}
                    />
                )}
            </AuthLayout>
        </div>
    );
};

export default AdminLogin;
