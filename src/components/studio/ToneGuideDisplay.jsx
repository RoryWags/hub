import React from "react";

const Row = ({ title, desc, badgeClass }) => (
  <div className="flex items-start gap-3">
    <div className="mt-1 h-3 w-3 rounded-full bg-slate-300" />
    <div>
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <div className="text-xs text-slate-600">{desc}</div>
    </div>
  </div>
);

export default function ToneGuideDisplay() {
  return (
    <div className="bg-white/70 rounded-lg p-4 border border-slate-200">
      <h4 className="font-semibold text-slate-900 mb-3">Volume Guide</h4>
      <div className="flex flex-col gap-4">
        <Row
          title="Louder (red)"
          desc="Use a stronger, more projected voice for emphasis."
          badgeClass="bg-red-100 text-red-700"
        />
        <Row
          title="Quieter (yellow)"
          desc="Reduce intensity for reflective or softer moments."
          badgeClass="bg-yellow-100 text-yellow-700"
        />
      </div>
    </div>
  );
}