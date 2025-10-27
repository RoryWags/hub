import React from "react";

const COLORS = {
  red:    { border: "border-red-500",    bg: "bg-red-100",    text: "text-red-700" },
  blue:   { border: "border-blue-500",   bg: "bg-blue-100",   text: "text-blue-700" },
  green:  { border: "border-green-500",  bg: "bg-green-100",  text: "text-green-700" },
  yellow: { border: "border-yellow-500", bg: "bg-yellow-100", text: "text-yellow-800" },
  purple: { border: "border-purple-600", bg: "bg-purple-100", text: "text-purple-700" },
  orange: { border: "border-orange-600", bg: "bg-orange-100", text: "text-orange-700" },
};

const GUIDE_ITEMS = [
  {
    key: "emphasize",
    label: "Emphasize",
    desc: "Stress this point, add weight",
    color: COLORS.red,
  },
  {
    key: "slow",
    label: "Slow Down",
    desc: "Reduce pace, be deliberate",
    color: COLORS.blue,
  },
  {
    key: "speed",
    label: "Speed Up",
    desc: "Increase pace, build energy",
    color: COLORS.green,
  },
  {
    key: "pause",
    label: "Pause",
    desc: "Take a brief, meaningful pause",
    color: COLORS.yellow,
  },
  {
    key: "auth",
    label: "Authoritative",
    desc: "Speak with confidence and command",
    color: COLORS.orange, // Authoritative = orange
  },
  {
    key: "caution",
    label: "Cautionary",
    desc: "Use a careful, warning tone",
    color: COLORS.purple, // Cautionary = purple
  },
];

function LegendItem({ item }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <span
        className={`mt-1 h-4 w-4 rounded-sm border-2 ${item.color.border} bg-white`}
        aria-hidden
      />
      <div>
        <div className="font-medium text-slate-800">{item.label}</div>
        <div className="text-sm text-slate-500">{item.desc}</div>
      </div>
    </div>
  );
}

export default function ColorGuideDisplay() {
  return (
    <div className="space-y-1">
      {GUIDE_ITEMS.map((it) => (
        <LegendItem key={it.key} item={it} />
      ))}
    </div>
  );
}