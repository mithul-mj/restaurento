import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { useForm, FormProvider } from "react-hook-form";
import { menuSchema } from "../../schemas/menuSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import FileUploadCard from "../common/FileUploadCard";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

const AddDishModal = ({ onClose, onSave, initialData, isSaving = false }) => {
  const methods = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      name: "",
      price: "",
      description: "",
      dietaryPreference: "veg",
      image: null,
      categories: [],
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = methods;

  const categories = watch("categories") || [];
  const dietaryPreference = watch("dietaryPreference");
  const busy = isSubmitting || isSaving;

  useEffect(() => {
    if (initialData) {
      const existingImage = !initialData.image
        ? null
        : typeof initialData.image === "string"
        ? { name: "Existing Image", size: 0, preview: initialData.image, isExisting: true }
        : initialData.image;

      reset({
        ...initialData,
        image: existingImage,
        categories: Array.isArray(initialData.categories)
          ? initialData.categories
          : [initialData.category || "Breakfast"],
      });
    } else {
      reset({
        name: "",
        price: "",
        description: "",
        dietaryPreference: "veg",
        image: null,
        categories: [],
      });
    }
  }, [initialData, reset]);

  const handleCategoryChange = (category) => {
    const newCategories = categories.includes(category)
      ? categories.filter((c) => c !== category)
      : [...categories, category];
    setValue("categories", newCategories, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    const finalData = {
      ...data,
      category: data.categories?.[0] || "Breakfast",
      categories: data.categories,
    };
    await onSave(finalData);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSubmit(onSubmit)(e);
  };

  const modalContent = (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={initialData ? "Edit Dish" : "Add New Dish"}
      subtitle="Configure dish details, dietary tag, pricing, and meal schedule."
      maxWidth="2xl"
      fontClassName="font-restaurant"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-dish-form"
            variant="primary"
            size="lg"
            loading={busy}
          >
            {busy ? "Saving..." : initialData ? "Save Changes" : "Add Dish"}
          </Button>
        </div>
      }
    >
      <FormProvider {...methods}>
        <form
          id="add-dish-form"
          onSubmit={handleFormSubmit}
          className="p-5 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="dish-name"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Dish Name
                </label>
                <input
                  id="dish-name"
                  {...register("name")}
                  className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
                  placeholder="e.g. Classic Margherita Pizza"
                />
                {errors.name && (
                  <span className="text-red-500 text-xs mt-1 block">
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="dish-price"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    ₹
                  </span>
                  <input
                    id="dish-price"
                    type="number"
                    step="0.01"
                    {...register("price")}
                    className="w-full h-10 pl-8 pr-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white placeholder:text-gray-400 tabular-nums focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
                    placeholder="0.00"
                  />
                </div>
                {errors.price && (
                  <span className="text-red-500 text-xs mt-1 block">
                    {errors.price.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <FileUploadCard
                name="image"
                label="Dish Image"
                required={true}
                aspectRatio={1}
                acceptedFileTypes={{
                  "image/*": [".jpeg", ".png", ".jpg", ".webp"],
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dish-description"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="dish-description"
              rows={3}
              {...register("description")}
              className="w-full p-3 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors resize-none"
              placeholder="Fresh basil, mozzarella, and san marzano tomatoes..."
            />
            {errors.description && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.description.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dietary Preference
            </label>
            <div className="flex flex-wrap gap-3">
              {[
                { value: "veg", label: "Vegetarian" },
                { value: "non-veg", label: "Non-Vegetarian" },
              ].map((opt) => {
                const active = dietaryPreference === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                      active
                        ? "border-[#ff5e00] bg-[#fff5eb] text-[#ff5e00]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      {...register("dietaryPreference")}
                      className="sr-only"
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${
                        opt.value === "veg" ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.dietaryPreference && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.dietaryPreference.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Available During
            </label>
            <div className="flex flex-wrap gap-3">
              {["Breakfast", "Lunch", "Dinner"].map((type) => {
                const checked = categories.includes(type);
                return (
                  <label
                    key={type}
                    className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                      checked
                        ? "border-[#ff5e00] bg-[#fff5eb] text-[#ff5e00]"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        checked
                          ? "bg-[#ff5e00] border-[#ff5e00]"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {checked && (
                        <Check className="text-white" size={12} strokeWidth={3} />
                      )}
                    </div>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => handleCategoryChange(type)}
                    />
                    <span>{type}</span>
                  </label>
                );
              })}
            </div>
            {errors.categories && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.categories.message}
              </span>
            )}
          </div>
        </form>
      </FormProvider>
    </Modal>
  );

  return createPortal(
    modalContent,
    document.getElementById("modal-root") || document.body
  );
};

export default AddDishModal;
