
import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { VolumeX, Volume2, Megaphone, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

const LEVELS = {
  whisper: { key: "whisper", label: "Whisper", color: "bg-yellow-50 text-yellow-800 border-yellow-300", Icon: VolumeX, hint: "Very quiet, airy, clear but gentle." },
  normal:  { key: "normal",  label: "Normal Voice", color: "bg-slate-50 text-slate-800 border-slate-300", Icon: Volume2, hint: "Conversational, relaxed and steady." },
  raised:  { key: "raised",  label: "Raised Voice", color: "bg-red-50 text-red-800 border-red-300", Icon: Megaphone, hint: "More energy and projection without shouting." },
};

const levelHighlightClass = {
  whisper: "bg-yellow-100 text-yellow-800 border-b-2 border-yellow-400",
  normal: "bg-slate-100 text-slate-900 border-b-2 border-slate-400",
  raised: "bg-red-100 text-red-800 border-b-2 border-red-500",
};

function splitSentences(text) {
  if (!text) return [];
  return text.split(/(?<=[.!?])\s+|\n+/g).map(s => s.trim()).filter(Boolean);
}

// Attempt to parse a level label at the start of a sentence:
// [whisper] Text..., (raised) Text..., {normal} Text..., whisper: Text..., raised - Text...
function parseLabeledSentence(line) {
  const m = /^\s*(?:\[(whisper|normal|raised)\]|\((whisper|normal|raised)\)|\{(whisper|normal|raised)\}|(whisper|normal|raised)\s*[:\-–])\s*(.+)$/i.exec(line);
  if (!m) return null;
  const level = (m[1] || m[2] || m[3] || m[4] || "").toLowerCase();
  const text = m[5]?.trim() || "";
  if (!LEVELS[level] || !text) return null;
  return { level, text };
}

function buildEntries(exercise) {
  // 1) Prefer labeled script_sentences from the entity
  if (Array.isArray(exercise.script_sentences) && exercise.script_sentences.length > 0) {
    const parsed = exercise.script_sentences
      .map(s => parseLabeledSentence(s) || null)
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
    // If unlabeled sentences are provided, alternate whisper/raised and insert normal occasionally
    const unlabeled = exercise.script_sentences.filter(Boolean);
    return autoAssignLevels(unlabeled);
  }

  // 2) If script_text exists, split and auto-assign
  const fromScript = splitSentences(exercise.script_text || "");
  if (fromScript.length > 0) return autoAssignLevels(fromScript);

  // 3) Curated defaults explaining storytelling impact (alternating quiet ↔ loud with a few normal resets)
  const defaults = [
    { level: "whisper", text: "Whispering invites the listener to lean in, creating intimacy and focus." },
    { level: "raised",  text: "A raised voice signals urgency and pulls a pivotal moment into the spotlight." },
    { level: "whisper", text: "A quiet line makes secrets feel personal, drawing the audience closer." },
    { level: "raised",  text: "Strong volume punctuates turning points so the stakes feel higher." },
    { level: "normal",  text: "Returning to a natural tone resets the baseline and keeps the story clear." },
    { level: "whisper", text: "Lowering your voice slows time and deepens suspense." },
    { level: "raised",  text: "Turning up your voice accelerates pace and delivers impact." },
    { level: "whisper", text: "Gentle delivery lets emotion breathe between the lines." },
    { level: "raised",  text: "Bold emphasis helps important truths land and linger." },
    { level: "whisper", text: "A hush frames delicate moments so they feel precious." },
    { level: "raised",  text: "A firm voice crowns the reveal with confidence." },
    { level: "normal",  text: "Neutral tone helps transitions feel seamless and grounded." },
    { level: "whisper", text: "Understated openings spark curiosity without giving too much away." },
    { level: "raised",  text: "Amplified delivery underlines change, urgency, and decisive action." },
    { level: "whisper", text: "Soft words can carry heavy meaning when the room is quiet." },
    { level: "raised",  text: "Louder lines can close a chapter with momentum and clarity." },
    { level: "normal",  text: "Balance volume with intention to keep the audience oriented." },
    { level: "whisper", text: "A quiet shift can make the listener feel like a confidant." },
    { level: "raised",  text: "A strong shift can make the listener feel the stakes in their chest." }
  ];
  return defaults;
}

function autoAssignLevels(sentences) {
  // Alternate whisper ↔ raised; insert normal every 3rd as a reset
  const seq = [];
  let quiet = true;
  for (let i = 0; i < sentences.length; i++) {
    const text = sentences[i];
    let level = quiet ? "whisper" : "raised";
    if ((i + 1) % 3 === 0) level = "normal";
    seq.push({ level, text });
    if (level !== "normal") quiet = !quiet; // flip only on whisper/raised
  }
  return seq;
}

export default function CrescendoTextExercise({ exercise }) {
  const entries = useMemo(() => buildEntries(exercise), [exercise]);
  const [idx, setIdx] = useState(0);

  const total = Math.max(entries.length, 1);
  const current = entries[idx] || { level: "normal", text: "" };
  const levelConfig = LEVELS[current.level] || LEVELS.normal;

  const next = () => setIdx(i => (i + 1) % total);
  const prev = () => setIdx(i => (i - 1 + total) % total);
  const reset = () => setIdx(0);

  const progressValue = total ? ((idx + 1) / total) * 100 : 0;

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-slate-800 font-medium">{exercise.title}</CardTitle>
            <p className="text-slate-600 mt-2">
              {exercise.instructions || "Read each sentence once at the indicated volume. Notice how changes in loudness shape pacing, tension, and impact."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Level indicator */}
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-md border ${levelConfig.color} font-semibold flex items-center gap-2`}>
            <levelConfig.Icon className="w-4 h-4" />
            {levelConfig.label}
          </div>
          <span className="text-slate-500 text-sm">
            Read the sentence at this volume. {levelConfig.hint}
          </span>
        </div>

        {/* Sentence display */}
        <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
          {current.text ? (
            <p className={`text-2xl leading-relaxed text-center font-medium px-2 inline-block rounded-md ${levelHighlightClass[levelConfig.key]}`}>
              {current.text}
            </p>
          ) : (
            <p className="text-slate-500">Add sentences to this exercise or use labeled sentences like “[whisper] Your line here”.</p>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={prev} disabled={entries.length <= 1}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <Button onClick={next}>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="text-sm text-slate-600">
            Sentence {Math.min(idx + 1, total)} of {total}
          </div>
        </div>

        <Progress value={progressValue} />

        {/* Tips */}
        {Array.isArray(exercise.tips) && exercise.tips.length > 0 && (
          <div className="mt-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">Tips</h4>
            <ul className="list-disc list-inside text-sm text-blue-900 space-y-1">
              {exercise.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
