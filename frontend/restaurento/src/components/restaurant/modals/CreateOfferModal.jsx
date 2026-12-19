import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";

const offerSchema = z
  .object({
    discountValue: z.preprocess(
      (val) =>
        val === "" || isNaN(val) || val === null ? undefined : Number(val),
      z
        .number({ required_error: "Discount amount is required" })
        .min(1, "Minimum ₹1 discount")
        .max(1000, "Discount cannot exceed ₹1000")
    ),
    minOrderValue: z.preprocess(
      (val) =>
        val === "" || isNaN(val) || val === null ? undefined : Number(val),
      z
        .number({ required_error: "Minimum bill is required" })
        .min(0, "Cannot be negative")
        .max(5000, "Minimum bill cannot exceed ₹5000")
    ),
    validFrom: z.string().optional().nullable(),
    validUntil: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      const discount = data.discountValue || 0;
      const minBill = data.minOrderValue || 0;
      return discount < minBill;
    },
    {
      message: "Discount must be less than the minimum bill",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      if (!data.validUntil || !data.validFrom) return true;
      return new Date(data.validUntil) > new Date(data.validFrom);
    },
    {
      message: "Expiry date must be after the start date",
      path: ["validUntil"],
    }
  );

const CreateOfferModal = ({
  isOpen,
  onClose,
  onCreate,
  isCreating,
  initialData,
}) => {
  const today = new Date().toISOString().split("T")[0];
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      discountValue: "",
      minOrderValue: "",
      validFrom: today,
      validUntil: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          discountValue: initialData.discountValue ?? "",
          minOrderValue: initialData.minOrderValue ?? "",
          validFrom: initialData.validFrom
            ? new Date(initialData.validFrom).toISOString().split("T")[0]
            : "",
          validUntil: initialData.validUntil
            ? new Date(initialData.validUntil).toISOString().split("T")[0]
            : "",
        });
      } else {
        reset({
          discountValue: "",
          minOrderValue: "",
          validFrom: new Date().toISOString().split("T")[0],
          validUntil: "",
        });
      }
    }
  }, [isOpen, reset, initialData]);

  const onFormSubmit = (data) => {
    onCreate(data);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Offer" : "Create New Offer"}
      subtitle={
        initialData
          ? "Update automatic discount details"
          : "Offer an automatic flat discount on qualifying bills"
      }
      maxWidth="md"
      fontClassName="font-restaurant"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="offer-modal-form"
            variant="primary"
            size="lg"
            loading={isCreating}
          >
            {isCreating
              ? initialData
                ? "Saving..."
                : "Creating..."
              : initialData
              ? "Save Changes"
              : "Launch Offer"}
          </Button>
        </div>
      }
    >
      <form
        id="offer-modal-form"
        onSubmit={handleSubmit(onFormSubmit)}
        className="p-5 sm:p-6 space-y-4"
      >
        <div>
          <label
            htmlFor="offer-discount"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Flat Discount Amount (₹)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
              ₹
            </span>
            <input
              id="offer-discount"
              type="number"
              placeholder="e.g. 100"
              {...register("discountValue")}
              className="w-full h-10 pl-8 pr-3.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 tabular-nums focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
            />
          </div>
          {errors.discountValue && (
            <span className="text-red-500 text-xs mt-1 block">
              {errors.discountValue.message}
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="offer-min-bill"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Minimum Bill Threshold (₹)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
              ₹
            </span>
            <input
              id="offer-min-bill"
              type="number"
              placeholder="e.g. 500"
              {...register("minOrderValue")}
              className="w-full h-10 pl-8 pr-3.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 tabular-nums focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
            />
          </div>
          {errors.minOrderValue && (
            <span className="text-red-500 text-xs mt-1 block">
              {errors.minOrderValue.message}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="offer-valid-from"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Start Date
            </label>
            <input
              id="offer-valid-from"
              type="date"
              min={!initialData ? today : undefined}
              {...register("validFrom")}
              className="w-full h-10 px-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
            />
            {errors.validFrom && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.validFrom.message}
              </span>
            )}
          </div>

          <div>
            <label
              htmlFor="offer-valid-until"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Expiry Date
            </label>
            <input
              id="offer-valid-until"
              type="date"
              min={!initialData ? today : undefined}
              {...register("validUntil")}
              className="w-full h-10 px-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
            />
            {errors.validUntil && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.validUntil.message}
              </span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default CreateOfferModal;
