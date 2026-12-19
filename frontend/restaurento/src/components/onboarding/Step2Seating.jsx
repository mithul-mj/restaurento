import { useFormContext } from "react-hook-form";
import MultiImageUpload from "../common/MultiImageUpload";

const Step2Seating = ({ isEditing = false }) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <div className="space-y-6">
      {!isEditing && (
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
            Seating, Rates & Photos
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Configure total table capacity, per-seat booking price, and restaurant gallery images.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="total-seats-input"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Total Seating Capacity
          </label>
          <input
            id="total-seats-input"
            {...register("totalSeats")}
            type="number"
            className="w-full h-10 px-3.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-900 tabular-nums focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 outline-none transition-colors placeholder:text-gray-400"
            placeholder="e.g. 50"
          />
          {errors.totalSeats && (
            <p className="text-red-500 text-xs mt-1">
              {errors.totalSeats.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="slot-price-input"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Seat Booking Price Per Person (₹)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
              ₹
            </span>
            <input
              id="slot-price-input"
              {...register("slotPrice")}
              type="number"
              className="w-full h-10 pl-8 pr-3.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-900 tabular-nums focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 outline-none transition-colors placeholder:text-gray-400"
              placeholder="0"
            />
          </div>
          {errors.slotPrice && (
            <p className="text-red-500 text-xs mt-1">
              {errors.slotPrice.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-1">
          Restaurant Photos
        </h3>
        <p className="text-xs text-gray-500 mb-3">
          Upload 3–5 photos showcasing your interior, exterior, and signature dishes.
        </p>

        <MultiImageUpload
          name="images"
          label=""
          maxFiles={5}
          aspectRatio={16 / 9}
        />
      </div>
    </div>
  );
};

export default Step2Seating;
