import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AdminModal from "../ui/AdminModal";
import AdminButton from "../ui/AdminButton";

const couponSchema = z.object({
    code: z.string({ required_error: "Coupon code is required" })
        .min(3, "Code must be at least 3 characters")
        .max(15, "Code is too long")
        .trim(),
    description: z.string({ required_error: "Description is required" })
        .min(10, "Description must be at least 10 characters")
        .max(500, "Description is too long")
        .trim(),
    discountValue: z.preprocess(
        (val) => (val === "" || isNaN(val) || val === null ? undefined : Number(val)),
        z.number({ required_error: "Discount percentage is required" }).min(1, "Minimum 1%").max(100, "Maximum 100%")
    ),
    maxDiscountCap: z.preprocess((val) => (val === "" || isNaN(val) || val === null ? undefined : Number(val)), 
        z.number({ required_error: "Max discount cap is required" })
        .min(1, "Cap must be at least ₹1")
        .max(1000, "Cap cannot exceed ₹1000")),
    minOrderValue: z.preprocess((val) => (val === "" || isNaN(val) || val === null ? undefined : Number(val)), 
        z.number().min(0, "Cannot be negative").max(5000, "Threshold cannot exceed ₹5000").optional()),
    expiryDate: z.string().optional().nullable().refine(val => {
        if (!val) return true;
        return new Date(val).setHours(0, 0, 0, 0) >= new Date().setHours(0, 0, 0, 0);
    }, "Expiry date cannot be in the past"),
    usageLimit: z.preprocess((val) => (val === "" || isNaN(val) || val === null ? undefined : Number(val)), z.number().min(1, "Minimum 1 usage").max(10000, "Limit cannot exceed 10,000").optional()),
    isActive: z.boolean().default(true).optional()
}).refine((data) => {
    const cap = data.maxDiscountCap || 0;
    const minBill = data.minOrderValue || 0;
    return minBill >= cap;
}, {
    message: "Minimum order value must be greater than or equal to the maximum discount cap",
    path: ["minOrderValue"]
});

const CreateCouponModal = ({ isOpen, onClose, onCreate, isCreating, initialData }) => {
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            code: "",
            description: "",
            discountValue: "",
            maxDiscountCap: "",
            minOrderValue: "",
            expiryDate: "",
            usageLimit: "",
            isActive: true
        }
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    code: initialData.code || "",
                    description: initialData.description || "",
                    discountValue: initialData.discountValue || "",
                    maxDiscountCap: initialData.maxDiscountCap || "",
                    minOrderValue: initialData.minOrderValue ?? "",
                    expiryDate: initialData.expiryDate ? new Date(initialData.expiryDate).toISOString().split('T')[0] : "",
                    usageLimit: initialData.usageLimit || "",
                    isActive: initialData.isActive ?? true
                });
            } else {
                reset({
                    code: "",
                    description: "",
                    discountValue: "",
                    maxDiscountCap: "",
                    minOrderValue: "",
                    expiryDate: "",
                    usageLimit: "",
                    isActive: true
                });
            }
        }
    }, [isOpen, initialData, reset]);

    const onFormSubmit = (data) => {
        // Pre-process date and limits if needed, string dates can usually be submitted straight to express
        onCreate(data);
    };

    return (
        <AdminModal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="lg"
            title={initialData ? "Edit Coupon" : "Create New Coupon"}
            subtitle="Configure discount rules, caps, and validity"
            footer={
                <div className="flex gap-3">
                    <AdminButton
                        variant="secondary"
                        size="lg"
                        onClick={onClose}
                        className="flex-1"
                    >
                        Cancel
                    </AdminButton>
                    <AdminButton
                        type="submit"
                        form="coupon-modal-form"
                        variant="primary"
                        size="lg"
                        loading={isCreating}
                        className="flex-1"
                    >
                        {isCreating ? "Saving..." : (initialData ? "Update Coupon" : "Save Coupon")}
                    </AdminButton>
                </div>
            }
        >
            <form id="coupon-modal-form" onSubmit={handleSubmit(onFormSubmit)} className="p-5 sm:p-6 space-y-4">

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Coupon Code</label>
                            <input
                                type="text"
                                placeholder="e.g. SUMMER50"
                                {...register("code")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors uppercase placeholder:normal-case"
                            />
                            {errors.code && <p className="text-red-500 text-xs">{errors.code.message}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Discount Percentage (%)</label>
                            <input
                                type="number"
                                placeholder="e.g. 20"
                                {...register("discountValue")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors"
                            />
                            {errors.discountValue && <p className="text-red-500 text-xs">{errors.discountValue.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-700 block">Description</label>
                        <textarea
                            placeholder="Brief description of the promotion"
                            {...register("description")}
                            className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors min-h-[80px]"
                        ></textarea>
                        {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Max Discount Cap (₹)</label>
                            <input
                                type="number"
                                placeholder="e.g. 100"
                                {...register("maxDiscountCap")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors"
                            />
                            {errors.maxDiscountCap && <p className="text-red-500 text-xs">{errors.maxDiscountCap.message}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Min Order Value (₹)</label>
                            <input
                                type="number"
                                placeholder="e.g. 500"
                                {...register("minOrderValue")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors"
                            />
                            {errors.minOrderValue && <p className="text-red-500 text-xs">{errors.minOrderValue.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Expiry Date</label>
                            <input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                {...register("expiryDate")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors"
                            />
                            {errors.expiryDate && <p className="text-red-500 text-xs">{errors.expiryDate.message}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 block">Usage Limit</label>
                            <input
                                type="number"
                                placeholder="e.g. 100"
                                {...register("usageLimit")}
                                className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors"
                            />
                            {errors.usageLimit && <p className="text-red-500 text-xs">{errors.usageLimit.message}</p>}
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-gray-50/70 border border-gray-200/80 rounded-xl">
                        <div>
                            <p className="text-sm font-medium text-gray-900">Coupon Status</p>
                            <p className="text-xs text-gray-500 mt-0.5">Activate or deactivate immediately</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                {...register("isActive")}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#ff5e00]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ff5e00]"></div>
                        </label>
                    </div>
            </form>
        </AdminModal>
    );
};

export default CreateCouponModal;
