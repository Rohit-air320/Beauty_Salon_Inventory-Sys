import React from "react";

const EmptyState = ({ title, description, action }) => (
  <div className="border border-dashed border-line rounded-lg py-14 px-6 text-center">
    <p className="text-sm font-medium text-ink">{title}</p>
    {description && <p className="text-sm text-ink-faint mt-1">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
