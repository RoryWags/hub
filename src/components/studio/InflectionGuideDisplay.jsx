import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const Row = ({ Icon, title, desc, badgeClass }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 rounded-full p-2 bg-slate-100">
      <Icon className="w-4 h-4 text-slate-600" />
    </div>
    <div>
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <div className="text-xs text-slate-600">
        For{" "}
        <span className={`px-1.5 py-0.5 rounded-md font-semibold ${badgeClass}`}>
          {badgeClass.includes("purple") ? "purple text" : "orange text"}
        </span>
        , {desc}
      </div>
    </div>
  </div>
);

export default function InflectionGuideDisplay() {
  return (
    <div className="bg-white/70 rounded-lg p-4 border border-slate-200">
      <h4 className="font-semibold text-slate-900 mb-3">Inflection Guide</h4>
      <div className="flex flex-col gap-4">
        <Row
          Icon={ArrowUpRight}
          title="Upward Inflection"
          desc="raise your pitch."
          badgeClass="bg-purple-100 text-purple-700"
        />
        <Row
          Icon={ArrowDownRight}
          title="Downward Inflection"
          desc="lower your pitch."
          badgeClass="bg-orange-100 text-orange-700"
        />
      </div>
    </div>
  );
}