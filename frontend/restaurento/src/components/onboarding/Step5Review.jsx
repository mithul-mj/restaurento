import React, { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useSelector } from "react-redux";
import { Clock, ChefHat, Users, Wallet } from "lucide-react";
import { formatTime12Hour } from "../../utils/timeUtils";
import { getImageUrl } from "../../utils/imageUtils";
import ImageGallery from "../shared/ImageGallery";
import MenuGrid from "../shared/MenuGrid";
import TimeSlotViewer from "../shared/TimeSlotViewer";
import Card from "../ui/Card";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const Step5Review = () => {
  const { user } = useSelector((state) => state.auth);
  const {
    watch,
    register,
    formState: { errors },
  } = useFormContext();

  const {
    images,
    menuItems: rawMenuItems,
    openingHours,
    tags,
    restaurantName,
    description,
    totalSeats,
    slotPrice,
  } = watch();

  const [activeTab, setActiveTab] = useState("Dinner");
  const days = openingHours?.days || [];
  const displayTags = Array.isArray(tags) ? tags : [];

  const menuItems = rawMenuItems || [];
  const filteredItems = menuItems.filter((item) => {
    const cats = item.categories || [item.category];
    return cats.includes(activeTab);
  });

  const displayImages = (Array.isArray(images) ? images : [])
    .map(getImageUrl)
    .filter(Boolean);

  const headingName =
    restaurantName || user?.restaurantName || "Your Restaurant";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
          Review & Submit
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Verify your restaurant details, opening schedule, and menu before finishing setup.
        </p>
      </div>

      <ImageGallery images={displayImages} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card title={`About ${headingName}`} icon={ChefHat} className="h-full">
          {displayTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {displayTags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 bg-orange-50 text-[#ff5e00] text-xs font-medium rounded-full border border-orange-100"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <p className="text-gray-600 leading-relaxed text-sm">
            {description || "No description provided."}
          </p>

          <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                <Users className="text-[#ff5e00]" size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Seating Capacity</p>
                <p className="font-semibold text-gray-900 text-sm tabular-nums">
                  {totalSeats || 0} Seats
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                <Wallet className="text-[#ff5e00]" size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Price Per Person</p>
                <p className="font-semibold text-gray-900 text-sm tabular-nums">
                  ₹{slotPrice || 0}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Opening Hours" icon={Clock} className="h-full">
          <div className="space-y-2.5">
            {days.map((day, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs sm:text-sm py-1 border-b border-gray-100 last:border-0"
              >
                <span className="font-medium text-gray-700 w-24 shrink-0">
                  {DAY_NAMES[i]}
                </span>
                {day.isClosed ? (
                  <span className="text-red-500 font-medium">Closed</span>
                ) : (
                  <span className="text-gray-600 tabular-nums">
                    {formatTime12Hour(day.startTime)} –{" "}
                    {formatTime12Hour(day.endTime)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Generated Time Slots">
        <TimeSlotViewer days={days} />
      </Card>

      <Card
        title="Menu Preview"
        headerRight={
          <div
            role="tablist"
            aria-label="Menu preview category"
            className="inline-flex bg-gray-50 border border-gray-200/70 p-0.5 rounded-lg gap-1"
          >
            {["Breakfast", "Lunch", "Dinner"].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  activeTab === tab
                    ? "bg-white text-[#ff5e00] font-semibold shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      >
        <MenuGrid items={filteredItems} activeTab={activeTab} />
      </Card>

      <div className="p-4 bg-orange-50/70 rounded-xl border border-orange-200/70">
        <label
          htmlFor="terms"
          className="flex items-start gap-3 cursor-pointer"
        >
          <input
            type="checkbox"
            {...register("termsAccepted")}
            id="terms"
            className="mt-0.5 w-4 h-4 accent-[#ff5e00] rounded cursor-pointer shrink-0"
          />
          <div>
            <span className="text-sm text-gray-800 font-medium leading-snug block">
              I confirm that all the information provided is accurate and grant
              permission to verify my business details.
            </span>
            {errors.termsAccepted && (
              <p className="text-red-500 text-xs mt-1">
                {errors.termsAccepted.message}
              </p>
            )}
          </div>
        </label>
      </div>
    </div>
  );
};

export default Step5Review;
