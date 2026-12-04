import React from "react";

const OPTIONS = [
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
];

const toISO = (date) => date.toISOString().slice(0, 10);

/**
 * Returns { start, end, prevStart, prevEnd } as ISO date strings for the given
 * preset, where prevStart/prevEnd is the immediately preceding period of the
 * same length (used for growth comparison).
 */
export const resolveRange = (preset) => {
  const now = new Date();
  const end = new Date(now);
  let start = new Date(now);

  if (preset === "today") {
    // start === end === today
  } else if (preset === "week") {
    const day = now.getDay(); // 0 = Sunday
    start.setDate(now.getDate() - day);
  } else if (preset === "month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const periodMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 24 * 60 * 60 * 1000);
  const prevStart = new Date(prevEnd.getTime() - periodMs);

  return {
    start: toISO(start),
    end: toISO(end),
    prevStart: toISO(prevStart),
    prevEnd: toISO(prevEnd),
  };
};

const DateRangeSelector = ({ value, onChange }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="border border-line rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
  >
    {OPTIONS.map((opt) => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);

export default DateRangeSelector;
