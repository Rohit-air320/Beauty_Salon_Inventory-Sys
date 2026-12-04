import React from "react";

const Input = ({ label, error, className = "", ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-ink-soft">{label}</label>}
    <input
      className={`border rounded-md px-3 py-2 text-sm text-ink placeholder:text-ink-faint bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${
        error ? "border-danger" : "border-line"
      } ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-danger">{error}</p>}
  </div>
);

export default Input;
