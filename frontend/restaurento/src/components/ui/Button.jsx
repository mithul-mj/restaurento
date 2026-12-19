import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-[#ff5e00] hover:bg-[#e05200] text-white border border-transparent",
  secondary:
    "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 hover:text-gray-900",
  danger:
    "bg-white hover:bg-red-50 text-red-600 border border-gray-200 hover:border-red-200",
  "danger-soft":
    "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/80",
  success:
    "bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent",
  "success-outline":
    "bg-white hover:bg-emerald-50 text-emerald-600 border border-gray-200 hover:border-emerald-200",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-3.5 text-xs",
  lg: "h-10 px-4 text-sm",
};

/**
 * Unified compact button primitive shared across admin and restaurant portals.
 */
const Button = ({
  children,
  variant = "secondary",
  size = "md",
  icon: Icon,
  iconSize = 15,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) => {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 disabled:opacity-45 disabled:cursor-not-allowed ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {Icon && <Icon size={iconSize} className="shrink-0" />}
      {children}
    </button>
  );
};

export default Button;
