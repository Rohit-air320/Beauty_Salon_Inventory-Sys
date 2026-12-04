import React from "react";

const variantClasses = {
  primary: "bg-primary-500 hover:bg-primary-600 text-white",
  secondary: "bg-white border border-line text-ink hover:border-ink/30",
  danger: "bg-danger hover:bg-danger/90 text-white",
  ghost: "text-ink-soft hover:text-ink hover:bg-black/5",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

const Button = ({ children, variant = "primary", size = "md", className = "", ...props }) => (
  <button
    className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default Button;
