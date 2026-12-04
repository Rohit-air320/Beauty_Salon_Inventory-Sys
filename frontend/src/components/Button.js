
import React from "react";

const variantClasses = {
  primary:
    "bg-violet-600 hover:bg-violet-700 text-white shadow-sm hover:shadow-md focus:ring-2 focus:ring-violet-300",
  secondary:
    "bg-white border border-violet-200 text-violet-700 hover:bg-violet-50 hover:border-violet-300",
  danger:
    "bg-red-500 hover:bg-red-600 text-white",
  ghost:
    "text-ink-soft hover:text-violet-700 hover:bg-violet-50",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default Button;
