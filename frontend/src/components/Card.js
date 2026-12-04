import React from "react";

const variantClasses = {
  default: "bg-white border border-line",
  highlight: "bg-primary-500 text-white",
  flat: "bg-transparent",
};

const Card = ({ children, className = "", variant = "default" }) => (
  <div className={`rounded-lg p-5 ${variantClasses[variant]} ${className}`}>{children}</div>
);

export default Card;
