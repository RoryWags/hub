
import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function parseLines(exercise) {
  // Supports both script_sentences (preferred) and script_text with newline separation.
  const sentences = Array.isArray(exercise.script_sentences)
    ? exercise.script_sentences
    : (exercise.script_text ? exercise.script_text.split(/\n+/) : []);

  return sentences
    .map((raw) => (typeof raw === "string" ? raw.trim() : ""))
    .filter(Boolean)
    .map((line) => {
      // Expected: SPEAKER:: dialogue
      const m = line.match(/^([^:]+)::\s*(.*)$/);
      if (m) {
        const speaker = m[1].trim();
        const text = m[2].trim();
        return { speaker, text };
      }
      // Fallback to narrator
      return { speaker: "NARRATOR", text: line };
    });
}

// Group lines into scenes using narrator "Scene ..." headers
function groupIntoScenes(lines) {
  const scenes = [];
  let current = { title: "Scene 1", lines: [] };

  lines.forEach((ln) => {
    const isSceneHeader =
      ln.speaker.toUpperCase() === "NARRATOR" && /^\s*Scene\b/i.test(ln.text);
    if (isSceneHeader) {
      if (current.lines.length > 0) scenes.push(current);
      current = { title: ln.text.trim(), lines: [] }; // use header as title; don't duplicate as a line
    } else {
      current.lines.push(ln);
    }
  });

  if (current.lines.length > 0 || scenes.length === 0) scenes.push(current);
  return scenes;
}

// Update name map to include Jess
const nameMap = {
  CHLOE: "Confident Chloe",
  "CONFIDENT CHLOE": "Confident Chloe",
  SARAH: "Scared Sarah",
  "SCARED SARAH": "Scared Sarah",
  ANDY: "Aggressive Andy",
  "AGGRESSIVE ANDY": "Aggressive Andy",
  JEN: "Jen the Joker",
  "JEN THE JOKER": "Jen the Joker",

  // Business meeting characters
  "RELAXED RYAN": "Relaxed Ryan",
  "ANALYTICAL ALICE": "Analytical Alice",
  "SKEPTICAL SAM": "Skeptical Sam",
  "DRIVEN DANA": "Driven Dana",

  // Simplified Dialogue character
  ALEX: "Alex",

  // NEW: Jess
  JESS: "Jess",

  NARRATOR: "Narrator",
};

// Add a unique violet color for Jess
const colorMap = {
  CHLOE: { bg: "bg-green-50", ring: "ring-green-200", text: "text-green-900", badge: "bg-green-100 text-green-800" },
  SARAH: { bg: "bg-blue-50", ring: "ring-blue-200", text: "text-blue-900", badge: "bg-blue-100 text-blue-800" },
  ANDY: { bg: "bg-red-50", ring: "ring-red-200", text: "text-red-900", badge: "bg-red-100 text-red-800" },
  JEN: { bg: "bg-pink-50", ring: "ring-pink-200", text: "text-pink-900", badge: "bg-pink-100 text-pink-800" },

  // Business meeting character colors
  "RELAXED RYAN": { bg: "bg-teal-50", ring: "ring-teal-200", text: "text-teal-900", badge: "bg-teal-100 text-teal-800" },
  "ANALYTICAL ALICE": { bg: "bg-indigo-50", ring: "ring-indigo-200", text: "text-indigo-900", badge: "bg-indigo-100 text-indigo-800" },
  "SKEPTICAL SAM": { bg: "bg-amber-50", ring: "ring-amber-200", text: "text-amber-900", badge: "bg-amber-100 text-amber-800" },
  "DRIVEN DANA": { bg: "bg-orange-50", ring: "ring-orange-200", text: "text-orange-900", badge: "bg-orange-100 text-orange-800" },

  // Simplified Dialogue + neutral narrator
  ALEX: { bg: "bg-blue-50", ring: "ring-blue-200", text: "text-blue-900", badge: "bg-blue-100 text-blue-800" },
  NARRATOR: { bg: "bg-slate-50", ring: "ring-slate-200", text: "text-slate-900", badge: "bg-slate-100 text-slate-800" },

  // NEW: Jess in violet
  JESS: { bg: "bg-violet-50", ring: "ring-violet-200", text: "text-violet-900", badge: "bg-violet-100 text-violet-800" },
};

// Change styling helper to allow colors for dialogue_script as well
function getStylesFor(speakerRaw, useColors = true) {
  const key = speakerRaw?.trim()?.toUpperCase() || "";
  const fullName = nameMap[key] || speakerRaw || "Narrator";
  if (!useColors) {
    return {
      fullName,
      bubbleCls: "bg-slate-50 ring-1 ring-slate-200",
      nameBadgeCls: "bg-slate-100 text-slate-800",
      textCls: "text-slate-800",
    };
  }
  const c = colorMap[key] || colorMap.NARRATOR;
  return {
    fullName,
    bubbleCls: `${c.bg} ring-1 ${c.ring}`,
    nameBadgeCls: c.badge,
    textCls: c.text,
  };
}

export default function DialogueScriptExercise({ exercise }) {
  const isCharacterTone = exercise?.type === "character_tone";
  const isDialogueScript = exercise?.type === "dialogue_script";

  const lines = useMemo(() => parseLines(exercise), [exercise]);

  // Enable scene grouping for any script that uses NARRATOR:: Scene ... headers
  const scenes = useMemo(() => groupIntoScenes(lines), [lines]);
  const isSceneBased = scenes.length > 1;

  const [sceneIndex, setSceneIndex] = useState(0);
  const activeScene = isSceneBased ? scenes[sceneIndex] : null;

  // Use colors for both character_tone and dialogue_script
  const useColors = isCharacterTone || isDialogueScript;

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl text-slate-800">
          {exercise.title || (isCharacterTone ? "Character Tone" : "Dialogue Script")}
        </CardTitle>
        {exercise.instructions && (
          <p className="text-slate-600 mt-2">{exercise.instructions}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Show one scene at a time when scenes exist (works for both types) */}
        {isSceneBased ? (
          <>
            {activeScene?.title && (
              <div className="text-sm font-semibold text-slate-700 mb-2">
                {activeScene.title} <span className="text-slate-500">({sceneIndex + 1} of {scenes.length})</span>
              </div>
            )}
            {(activeScene?.lines || []).map(({ speaker, text }, idx) => {
              const sty = getStylesFor(speaker, useColors);
              return (
                <div key={idx} className={`rounded-xl px-4 py-3 ${sty.bubbleCls}`}>
                  <div className="mb-1">
                    <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-md ${sty.nameBadgeCls}`}>
                      {sty.fullName}
                    </span>
                  </div>
                  <p className={`leading-relaxed ${sty.textCls}`}>
                    {text}
                  </p>
                </div>
              );
            })}
            {/* Navigation */}
            {scenes.length > 1 && (
              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-slate-500">
                  Scene {sceneIndex + 1} of {scenes.length}
                </div>
                {sceneIndex < scenes.length - 1 ? (
                  <Button
                    onClick={() => setSceneIndex((i) => i + 1)}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    Next Scene
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setSceneIndex(0)}>
                    Restart
                  </Button>
                )}
              </div>
            )}
          </>
        ) : (
          // No scenes defined: show all lines with colors
          lines.map(({ speaker, text }, idx) => {
            const sty = getStylesFor(speaker, useColors);
            return (
              <div key={idx} className={`rounded-xl px-4 py-3 ${sty.bubbleCls}`}>
                <div className="mb-1">
                  <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-md ${sty.nameBadgeCls}`}>
                    {sty.fullName}
                  </span>
                </div>
                <p className={`leading-relaxed ${sty.textCls}`}>
                  {text}
                </p>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
