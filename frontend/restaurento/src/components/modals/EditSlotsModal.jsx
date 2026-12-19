import React from "react";
import { createPortal } from "react-dom";
import { Trash2, Clock } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { formatTime12Hour } from "../../utils/timeUtils";
import Modal from "../ui/Modal";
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

const EditSlotsModal = ({ onClose }) => {
  const { watch, setValue } = useFormContext();
  const openingHours = watch("openingHours");
  const isSameEveryDay = openingHours?.isSameEveryDay;
  const days = openingHours?.days || [];

  const removeSlot = (dayIndex, slotIndex) => {
    if (isSameEveryDay) {
      days.forEach((day, i) => {
        const nextSlots = [...(day?.generatedSlots || [])];
        nextSlots.splice(slotIndex, 1);
        setValue(`openingHours.days.${i}.generatedSlots`, nextSlots, {
          shouldDirty: true,
        });
      });
      return;
    }

    const currentSlots = [...(days[dayIndex]?.generatedSlots || [])];
    currentSlots.splice(slotIndex, 1);
    setValue(`openingHours.days.${dayIndex}.generatedSlots`, currentSlots, {
      shouldDirty: true,
    });
  };

  const modalContent = (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Manage Time Slots"
      subtitle="Review or remove specific booking slots from your schedule."
      maxWidth="2xl"
      fontClassName="font-restaurant"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="primary" size="lg" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="p-5 sm:p-6 space-y-6">
        {days.map((day, dayIndex) => {
          if (isSameEveryDay && dayIndex > 0) return null;

          return (
            <div key={dayIndex} className="space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="font-semibold text-gray-900 text-sm">
                  {isSameEveryDay ? "Every Day Schedule" : DAY_NAMES[dayIndex]}
                </h3>
                {day.isClosed && (
                  <span className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                    Closed
                  </span>
                )}
              </div>

              {(!day.generatedSlots || day.generatedSlots.length === 0) &&
                !day.isClosed && (
                  <p className="text-xs text-gray-400">
                    No slots generated for this period.
                  </p>
                )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {day.generatedSlots?.map((slot, slotIndex) => (
                  <div
                    key={slotIndex}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-orange-200 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 font-medium tabular-nums">
                      <Clock size={14} className="text-gray-400 shrink-0" />
                      <span>{formatTime12Hour(slot.startTime)}</span>
                      <span className="text-gray-300">–</span>
                      <span>{formatTime12Hour(slot.endTime)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSlot(dayIndex, slotIndex)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove slot"
                      aria-label="Remove slot"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );

  return createPortal(
    modalContent,
    document.getElementById("modal-root") || document.body
  );
};

export default EditSlotsModal;
