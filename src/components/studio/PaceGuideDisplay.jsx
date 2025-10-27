import React from "react";
import { Rabbit, Turtle } from "lucide-react";

const Item = ({ Icon, title, subtitle, color }) => (
  <div className="flex items-center gap-3">
    <div className={`p-2 rounded-full ${color.bg}`}>
      <Icon className={`w-5 h-5 ${color.icon}`} />
    </div>
    <div>
      <div className="text-sm font-medium text-slate-800">{title}</div>
      <div className="text-xs text-slate-600">{subtitle}</div>
    </div>
  </div>
);

export default function PaceGuideDisplay() {
  const colors = {
    fast: { bg: "bg-green-100", icon: "text-green-600" },
    slow: { bg: "bg-blue-100", icon: "text-blue-600" },
  };
  return (
    <div className="bg-white/70 rounded-lg p-4 border border-slate-200">
      <h4 className="font-semibold text-slate-900 mb-3">Pace Guide</h4>
      <div className="flex flex-col gap-4">
        <Item
          Icon={Rabbit}
          title="Speed Up"
          subtitle="Increase your reading pace."
          color={colors.fast}
        />
        <Item
          Icon={Turtle}
          title="Slow Down"
          subtitle="Decrease your reading pace."
          color={colors.slow}
        />
      </div>
    </div>
  );
}