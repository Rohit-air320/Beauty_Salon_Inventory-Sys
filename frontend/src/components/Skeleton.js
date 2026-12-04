import React from "react";

export const SkeletonLine = ({ className = "" }) => (
  <div className={`bg-line/70 rounded animate-pulse ${className}`} />
);

export const SkeletonCard = () => (
  <div className="border border-line rounded-lg p-5">
    <SkeletonLine className="h-3 w-2/3 mb-3" />
    <SkeletonLine className="h-6 w-1/3" />
  </div>
);

const Skeleton = { SkeletonLine, SkeletonCard };
export default Skeleton;
