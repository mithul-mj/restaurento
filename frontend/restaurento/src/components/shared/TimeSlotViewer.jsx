import React, { useState, useEffect } from 'react';
import { formatTime12Hour } from '../../utils/timeUtils';

const DAY_NAMES = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const TimeSlotViewer = ({ days = [] }) => {
    const [selectedDayIndex, setSelectedDayIndex] = useState(0);

    // Create a stable string signature of which days are open/closed
    // This ensures we only reset the view if the schedule *actually* changes, not just on re-renders.
    const scheduleSignature = days.map(d => d.isClosed ? '0' : '1').join('');

    useEffect(() => {
        if (days && days.length > 0) {
            const firstOpen = days.findIndex((day) => !day.isClosed);
            if (firstOpen !== -1) {
                setSelectedDayIndex(firstOpen);
            } else {
                setSelectedDayIndex(0);
            }
        }
    }, [scheduleSignature]); // Only re-run if the open/closed schedule changes

    const selectedDay = days[selectedDayIndex];
    // Safety check in case selectedDayIndex is out of bounds relative to new days array
    const safeSelectedDay = selectedDay || (days.length > 0 ? days[0] : null);
    const slots = safeSelectedDay?.generatedSlots || [];

    // If no days provided, render nothing or empty state
    if (!days || days.length === 0) {
        return <div className="text-gray-400 text-sm">No schedule information available.</div>;
    }

    return (
        <div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-5">
                {days.map((day, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedDayIndex(index)}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border transition-colors ${selectedDayIndex === index
                            ? "border-[#ff5e00] bg-[#fff5eb] text-[#ff5e00]"
                            : "border-gray-200/70 bg-white text-gray-500 hover:bg-gray-50"
                            }`}>
                        <span className="text-[11px] sm:text-xs font-semibold tracking-wide uppercase">
                            {DAY_NAMES[index].substring(0, 3)}
                        </span>
                        <div
                            className={`w-1.5 h-1.5 rounded-full mt-1 ${day.isClosed ? "bg-gray-300" : "bg-emerald-500"}`}></div>
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {safeSelectedDay?.isClosed ? (
                    <div className="col-span-full text-center py-10 text-gray-500 text-xs bg-gray-50/70 rounded-lg border border-dashed border-gray-200">
                        Closed on {DAY_NAMES[selectedDayIndex]}
                    </div>
                ) : slots.length > 0 ? (
                    slots.map((slot, idx) => (
                        <div
                            key={idx}
                            className="py-2 px-2.5 border border-gray-200/80 bg-gray-50/40 rounded-lg text-center text-xs font-medium text-gray-700 hover:border-orange-200 hover:bg-orange-50/50 hover:text-[#ff5e00] transition-colors whitespace-nowrap tabular-nums">
                            {formatTime12Hour(slot.startTime)} –{" "}
                            {formatTime12Hour(slot.endTime)}
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center py-10 text-gray-500 text-xs bg-gray-50/70 rounded-lg border border-dashed border-gray-200">
                        No slots generated
                    </div>
                )}
            </div>
        </div>
    );
};

export default TimeSlotViewer;
