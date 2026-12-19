import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

const isEqualOption = (a, b) =>
  a === b || (a != null && b != null && String(a) === String(b));

/**
 * Accessible custom listbox select replacement styled consistently for admin and restaurant panels.
 */
const Select = ({
  value,
  onChange,
  options = [],
  prefix,
  icon: Icon,
  ariaLabel,
  placeholder = "Select...",
  align = "left",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);

  const selectedIndex = options.findIndex((opt) =>
    isEqualOption(opt.value, value)
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const toggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      }
      return next;
    });
  };

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "Enter" ||
        e.key === " "
      ) {
        e.preventDefault();
        setIsOpen(true);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(
        (prev) => (prev - 1 + options.length) % options.length
      );
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (highlightedIndex >= 0 && options[highlightedIndex]) {
        handleSelect(options[highlightedIndex].value);
      }
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  const alignClass =
    align === "right"
      ? "right-0"
      : align === "responsive-right"
      ? "right-0 sm:left-0 sm:right-auto"
      : "left-0";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`w-full h-10 px-3.5 bg-white border rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-between gap-2.5 whitespace-nowrap focus:outline-none ${
          isOpen
            ? "border-[#ff5e00] ring-2 ring-[#ff5e00]/15"
            : "border-gray-200 focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {Icon && <Icon size={15} className="text-gray-400 shrink-0" />}
          <span className="truncate">
            {prefix && (
              <span className="text-gray-400 font-normal mr-1">{prefix}</span>
            )}
            <span className="text-gray-800">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`text-gray-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#ff5e00]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full mt-1.5 ${alignClass} z-40 min-w-full w-max max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-gray-200/90 shadow-lg py-1.5 animate-in fade-in zoom-in-95 duration-150 focus:outline-none`}
        >
          {options.map((opt, idx) => {
            const isSelected = isEqualOption(opt.value, value);
            const isHighlighted = idx === highlightedIndex;

            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(opt.value)}
                className={`mx-1.5 px-3 py-2 rounded-lg text-sm cursor-pointer flex items-center justify-between gap-4 transition-colors ${
                  isSelected
                    ? "bg-[#fff5eb] text-[#ff5e00] font-medium"
                    : isHighlighted
                    ? "bg-gray-50 text-gray-900"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span className="whitespace-nowrap">{opt.label}</span>
                {isSelected && (
                  <Check size={14} className="text-[#ff5e00] shrink-0" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Select;
