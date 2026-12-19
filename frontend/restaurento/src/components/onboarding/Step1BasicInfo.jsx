import { useFormContext, useFieldArray } from "react-hook-form";
import { useState, useEffect } from "react";
import { X, Settings } from "lucide-react";
import EditSlotsModal from "../modals/EditSlotsModal";
import { calculateSlots } from "../../utils/slotGenerator";
import Select from "../ui/Select";
import Button from "../ui/Button";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const DURATION_OPTIONS = [
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "60 minutes" },
  { value: 90, label: "90 minutes" },
];

const GAP_OPTIONS = [
  { value: 0, label: "0 minutes" },
  { value: 5, label: "5 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
];

const Step1BasicInfo = ({ isEditing = false }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    register,
    control,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const { fields } = useFieldArray({
    control,
    name: "openingHours.days",
  });

  const tags = watch("tags") || [];
  const isSameEveryDay = watch("openingHours.isSameEveryDay");
  const days = watch("openingHours.days");
  const duration = watch("slotConfig.duration") ?? 60;
  const gap = watch("slotConfig.gap") ?? 0;

  const [tagInput, setTagInput] = useState("");

  // Generate default onboarding slots only when fresh form has empty slots
  useEffect(() => {
    if (isEditing || !Array.isArray(days) || days.length === 0) return;
    const allEmpty = days.every(
      (d) => !d.generatedSlots || d.generatedSlots.length === 0
    );
    if (allEmpty) {
      days.forEach((day, index) => {
        if (!day.isClosed && day.startTime && day.endTime) {
          const slots = calculateSlots(day.startTime, day.endTime, duration, gap);
          setValue(`openingHours.days.${index}.generatedSlots`, slots);
        }
      });
    }
  }, [isEditing]);

  const regenerateAllOpenDays = (nextDuration, nextGap, forceSameEveryDay) => {
    const currentDays = getValues("openingHours.days") || [];
    const sameEveryDay =
      typeof forceSameEveryDay === "boolean"
        ? forceSameEveryDay
        : getValues("openingHours.isSameEveryDay");

    if (sameEveryDay && currentDays[0]) {
      const startTime = currentDays[0].startTime || "09:00";
      const endTime = currentDays[0].endTime || "22:00";
      const masterSlots = calculateSlots(
        startTime,
        endTime,
        nextDuration,
        nextGap
      );
      currentDays.forEach((_, idx) => {
        setValue(`openingHours.days.${idx}.isClosed`, false);
        setValue(`openingHours.days.${idx}.startTime`, startTime);
        setValue(`openingHours.days.${idx}.endTime`, endTime);
        setValue(`openingHours.days.${idx}.generatedSlots`, masterSlots, {
          shouldDirty: true,
        });
      });
      return;
    }

    currentDays.forEach((day, idx) => {
      if (!day.isClosed && day.startTime && day.endTime) {
        const slots = calculateSlots(
          day.startTime,
          day.endTime,
          nextDuration,
          nextGap
        );
        setValue(`openingHours.days.${idx}.generatedSlots`, slots, {
          shouldDirty: true,
        });
      }
    });
  };

  const addTag = (e) => {
    e.preventDefault();
    const input = tagInput.trim().toLowerCase();
    if (!input) return;

    const MAX_TAGS = 5;
    if (tags.length >= MAX_TAGS) {
      setError("tags", { type: "manual", message: "Maximum 5 tags allowed" });
      return;
    }

    if (tags.includes(input)) {
      setError("tags", {
        type: "manual",
        message: `"${input}" is already added`,
      });
      return;
    }

    clearErrors("tags");
    setValue("tags", [...tags, input], { shouldValidate: true });
    setTagInput("");
  };

  const removeTag = (tagToRemove) => {
    setValue(
      "tags",
      tags.filter((tag) => tag !== tagToRemove),
      { shouldValidate: true }
    );
  };

  const updateSlotsForDay = (
    dayIndex,
    currentDays,
    currentDuration,
    currentGap
  ) => {
    const day = currentDays[dayIndex];
    if (!day.isClosed && day.startTime && day.endTime) {
      const newSlots = calculateSlots(
        day.startTime,
        day.endTime,
        currentDuration,
        currentGap
      );
      setValue(`openingHours.days.${dayIndex}.generatedSlots`, newSlots, {
        shouldDirty: true,
      });
      return newSlots;
    }
    return [];
  };

  const handleTimeBlur = (index) => {
    const currentDays = getValues("openingHours.days");
    const currentDuration = getValues("slotConfig.duration") ?? 60;
    const currentGap = getValues("slotConfig.gap") ?? 0;
    const isSame = getValues("openingHours.isSameEveryDay");

    const newSlots = updateSlotsForDay(
      index,
      currentDays,
      currentDuration,
      currentGap
    );

    if (isSame && index === 0) {
      const masterDay = currentDays[0];
      for (let i = 1; i < currentDays.length; i++) {
        setValue(`openingHours.days.${i}.startTime`, masterDay.startTime);
        setValue(`openingHours.days.${i}.endTime`, masterDay.endTime);
        setValue(`openingHours.days.${i}.isClosed`, false);
        setValue(`openingHours.days.${i}.generatedSlots`, newSlots, {
          shouldDirty: true,
        });
      }
    }
  };

  const handleSameEveryDayToggle = (checked) => {
    setValue("openingHours.isSameEveryDay", checked, { shouldDirty: true });
    if (checked) {
      regenerateAllOpenDays(duration, gap, true);
    }
  };

  const handleDayClosedToggle = (index, closed) => {
    setValue(`openingHours.days.${index}.isClosed`, closed, {
      shouldDirty: true,
      shouldValidate: true,
    });
    if (!closed) {
      const currentDays = getValues("openingHours.days");
      updateSlotsForDay(index, currentDays, duration, gap);
    }
  };

  return (
    <div className="space-y-6">
      {!isEditing && (
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
            Basic Information & Schedule
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Describe your restaurant, cuisine tags, opening hours, and booking slots.
          </p>
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label
            htmlFor="restaurant-description"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Restaurant Description
          </label>
          <textarea
            id="restaurant-description"
            {...register("description")}
            rows={4}
            className="w-full p-3.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-900 focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 outline-none transition-colors resize-none placeholder:text-gray-400"
            placeholder="Describe what makes your restaurant special (max 500 characters)."
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="restaurant-tags-input"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Cuisine Tags{" "}
            {tags.length > 0 && (
              <span className="text-gray-400 font-normal tabular-nums">
                ({tags.length}/5)
              </span>
            )}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="restaurant-tags-input"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTag(e)}
              disabled={tags.length >= 5}
              className="w-full sm:flex-1 sm:w-auto min-w-0 h-10 shrink-0 px-3.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-900 focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-400"
              placeholder={
                tags.length >= 5 ? "Maximum 5 tags reached" : "Add cuisine tags (e.g. italian, grill)..."
              }
            />
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={addTag}
              disabled={tags.length >= 5}
              className="shrink-0"
            >
              Add Tag
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-2 mt-2.5 flex-wrap">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-gray-50 px-3 py-1 rounded-full text-xs font-medium text-gray-700 inline-flex items-center gap-1.5 border border-gray-200"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => removeTag(tag)}
                    className="hover:text-red-500 text-gray-400 transition-colors"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
          {errors.tags && (
            <p className="text-red-500 text-xs mt-1">{errors.tags.message}</p>
          )}
        </div>

        {/* Opening Hours */}
        <div className="border border-gray-200/80 rounded-xl p-4 sm:p-5 bg-gray-50/40">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-200/70">
            <h3 className="text-sm font-semibold text-gray-900">
              Opening Hours
            </h3>
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(isSameEveryDay)}
                onChange={(e) => handleSameEveryDayToggle(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                  isSameEveryDay ? "bg-[#ff5e00]" : "bg-gray-200"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
                    isSameEveryDay ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
              <span className="text-xs font-medium text-gray-700">
                Same hours every day
              </span>
            </label>
          </div>

          <div className="divide-y divide-gray-200/60">
            {fields.map((field, index) => {
              if (isSameEveryDay && index > 0) return null;
              const isDayClosed = Boolean(watch(`openingHours.days.${index}.isClosed`));

              return (
                <div
                  key={field.id}
                  className="grid grid-cols-1 sm:grid-cols-[150px_1fr] items-start sm:items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer">
                      {!isSameEveryDay && (
                        <input
                          type="checkbox"
                          checked={!isDayClosed}
                          onChange={(e) =>
                            handleDayClosedToggle(index, !e.target.checked)
                          }
                          aria-label={`${DAY_NAMES[index]} open`}
                          className="w-4 h-4 accent-[#ff5e00] rounded cursor-pointer"
                        />
                      )}
                      <span
                        className={`text-sm font-medium ${
                          isSameEveryDay ? "text-[#ff5e00]" : "text-gray-800"
                        }`}
                      >
                        {isSameEveryDay ? "Every Day" : DAY_NAMES[index]}
                      </span>
                    </label>
                    {isDayClosed && (
                      <span className="text-xs font-medium text-red-600 sm:hidden">
                        Closed
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div
                      className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 flex-1 min-w-0 transition-opacity ${
                        isDayClosed
                          ? "opacity-40 pointer-events-none"
                          : "opacity-100"
                      }`}
                    >
                      <input
                        type="time"
                        aria-label={`${DAY_NAMES[index]} opening time`}
                        {...register(`openingHours.days.${index}.startTime`, {
                          onBlur: () => handleTimeBlur(index),
                        })}
                        className="w-full min-w-0 h-10 px-3 bg-white border border-gray-200 rounded-lg outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 text-xs sm:text-sm font-medium text-gray-700"
                      />
                      <span className="text-xs text-gray-400 font-medium text-center">
                        to
                      </span>
                      <input
                        type="time"
                        aria-label={`${DAY_NAMES[index]} closing time`}
                        {...register(`openingHours.days.${index}.endTime`, {
                          onBlur: () => handleTimeBlur(index),
                        })}
                        className="w-full min-w-0 h-10 px-3 bg-white border border-gray-200 rounded-lg outline-none focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 text-xs sm:text-sm font-medium text-gray-700"
                      />
                    </div>
                    {isDayClosed && (
                      <span className="hidden sm:inline text-xs font-medium text-red-600 shrink-0">
                        Closed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {errors.openingHours?.days && (
            <p className="text-red-500 text-xs mt-2">
              {errors.openingHours.days.message}
            </p>
          )}
        </div>

        {/* Slot Configuration */}
        <div className="border border-gray-200/80 rounded-xl p-4 sm:p-5 bg-gray-50/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-medium text-gray-700 mb-1.5">
                Slot Duration
              </span>
              <Select
                value={Number(duration)}
                onChange={(val) => {
                  const num = Number(val);
                  setValue("slotConfig.duration", num, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  regenerateAllOpenDays(num, Number(gap));
                }}
                options={DURATION_OPTIONS}
                ariaLabel="Select slot duration"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-gray-700 mb-1.5">
                Slots Gap
              </span>
              <Select
                value={Number(gap)}
                onChange={(val) => {
                  const num = Number(val);
                  setValue("slotConfig.gap", num, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  regenerateAllOpenDays(Number(duration), num);
                }}
                options={GAP_OPTIONS}
                ariaLabel="Select gap between slots"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-white rounded-lg border border-gray-200/80">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700">
              <Settings size={15} className="text-[#ff5e00] shrink-0" />
              <span>Customize or remove individual generated booking slots.</span>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsModalOpen(true)}
              className="shrink-0"
            >
              View & Edit Slots
            </Button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <EditSlotsModal onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
};

export default Step1BasicInfo;
