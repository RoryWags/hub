
import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Play, RotateCcw, SkipForward, Megaphone, Volume2, VolumeX } from "lucide-react";

function toSentences(text) {
  if (!text) return [];
  const raw = text.split(/(?<=[.!?])\s+|\n+/g).map((s) => s.trim()).filter(Boolean);
  return raw;
}

function buildPhrases(exercise) {
  const explicit = Array.isArray(exercise.script_sentences)
    ? exercise.script_sentences.filter(Boolean)
    : [];
  const split = toSentences(exercise.script_text || "");

  // Curated defaults about volume in storytelling
  const defaults = [
    "Whisper to invite the listener closer; intimacy sharpens attention.",
    "A quiet tone builds suspense before a reveal.",
    "Speaking softly slows the moment and makes small details feel important.",
    "A raised voice signals urgency and lifts the scene into the spotlight.",
    "More volume adds momentum—use it to push through turning points.",
    "A firm voice helps the truth land with clarity and conviction.",
    "Return to a natural tone to steady the pace and reset the room.",
    "Softening your voice creates contrast so peaks feel more powerful.",
    "A measured rise in volume underlines growing stakes without shouting.",
    "Whispered questions pull the audience into the mystery.",
    "Raise your voice to mark the answer as a decisive shift.",
    "Gentle narration lets emotion breathe between lines and pauses.",
    "Strong delivery gives key moments weight and finality.",
    "A soft start primes curiosity; a bold finish delivers impact.",
    "Understate the setup so the reveal can truly resonate.",
    "A warmer, stronger voice can energize the scene’s climax.",
    "Bring the volume back down to guide the listener into reflection.",
    "Quiet words linger; louder ones drive action forward.",
    "Use a hush to center the listener; use strength to move them.",
    "Contrast—soft then strong—keeps the ear engaged and the story alive."
  ];

  const dedupe = (arr) => {
    const seen = new Set();
    return arr.filter((s) => {
      const key = String(s || "").trim().toLowerCase();
      if (!key) return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  // If explicit sentences exist but are too few, append defaults.
  if (explicit.length > 0) {
    let merged = dedupe([...explicit, ...defaults]);
    if (merged.length < 10) {
      merged = dedupe([...merged, ...defaults]); // top up once more if still short
    }
    return merged;
  }

  // If script_text exists but yields too few sentences, append defaults.
  if (split.length > 0) {
    let merged = dedupe([...split, ...defaults]);
    if (merged.length < 10) {
      merged = dedupe([...merged, ...defaults]);
    }
    return merged;
  }

  // Fallback to defaults
  return defaults;
}

const levels = [
  { key: "whisper", label: "Whisper", color: "bg-yellow-50 text-yellow-800 border-yellow-300", Icon: VolumeX, hint: "Very quiet, airy, but still clear." },
  { key: "normal", label: "Normal Voice", color: "bg-slate-50 text-slate-800 border-slate-300", Icon: Volume2, hint: "Conversational, relaxed and steady." },
  { key: "raised", label: "Raised Voice", color: "bg-red-50 text-red-800 border-red-300", Icon: Megaphone, hint: "More energy and projection without shouting." },
];

const STOPWORDS = new Set([
  "a","an","the","and","or","but","so","to","of","in","on","for","with","at","by","from",
  "up","down","over","under","into","out","as","is","are","was","were","be","been","being",
  "that","this","those","these","it","its","it's","you","your","we","they","them","he","she",
  "his","her","their","our","i","me","my","mine","yours","us","do","does","did","have","has",
  "had","will","would","can","could","should"
]);

function normalizeWord(w) {
  return (w || "").toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
}

function selectTargetWordIndex(words) {
  for (let i = 0; i < words.length; i++) {
    const norm = normalizeWord(words[i]);
    if (norm && !STOPWORDS.has(norm) && norm.length > 3) return i;
  }
  return Math.max(0, Math.floor(words.length / 2));
}

export default function VolumeStepsGame({ exercise }) {
  const phrases = useMemo(() => buildPhrases(exercise), [exercise]);

  const wordsBySentence = useMemo(
    () => phrases.map((p) => p.split(/\s+/).filter(Boolean)),
    [phrases]
  );
  const targetIndices = useMemo(
    () => wordsBySentence.map(selectTargetWordIndex),
    [wordsBySentence]
  );

  const [started, setStarted] = useState(false);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [levelIndex, setLevelIndex] = useState(0);
  const [completed, setCompleted] = useState(0);

  const totalRounds = useMemo(
    () => (phrases.length > 0 ? phrases.length * levels.length : 0),
    [phrases.length]
  );

  const currentSentence = phrases[sentenceIndex] || "";
  const currentWords = wordsBySentence[sentenceIndex] || [];
  const targetWordIndex = targetIndices[sentenceIndex] ?? 0;
  const currentLevel = levels[levelIndex];

  const next = () => {
    if (!started || !currentSentence) return;

    setCompleted((c) => c + 1);

    let nl = levelIndex + 1;
    let ns = sentenceIndex;

    if (nl >= levels.length) {
      nl = 0;
      ns = sentenceIndex + 1;
    }
    if (ns >= phrases.length) {
      setStarted(false);
      return;
    }

    setLevelIndex(nl);
    setSentenceIndex(ns);
  };

  const start = () => {
    setStarted(true);
    setSentenceIndex(0);
    setLevelIndex(0);
    setCompleted(0);
  };

  const reset = () => {
    setStarted(false);
    setSentenceIndex(0);
    setLevelIndex(0);
    setCompleted(0);
  };

  const levelHighlightClass = {
    whisper: "bg-yellow-100 text-yellow-800 border-b-2 border-yellow-400",
    normal: "bg-slate-100 text-slate-900 border-b-2 border-slate-400",
    raised: "bg-red-100 text-red-800 border-b-2 border-red-500",
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-slate-800 font-medium">{exercise.title}</CardTitle>
            {exercise.instructions && (
              <p className="text-slate-600 mt-2">{exercise.instructions}</p>
            )}
          </div>
          <div className="flex gap-2">
            {!started ? (
              <Button onClick={start} className="bg-emerald-600 hover:bg-emerald-700">
                <Play className="w-4 h-4 mr-2" />
                Start Session
              </Button>
            ) : (
              <Button onClick={reset} variant="outline">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-md border ${currentLevel.color} font-semibold flex items-center gap-2`}>
            <currentLevel.Icon className="w-4 h-4" />
            {currentLevel.label}
          </div>
          <span className="text-slate-500 text-sm">
            Say the highlighted word with this volume. {currentLevel.hint}
          </span>
        </div>

        <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
          {currentSentence ? (
            <p className="text-2xl leading-relaxed text-center font-medium text-slate-800">
              {currentSentence.split(/\s+/).map((w, i, arr) => (
                <span
                  key={i}
                  className={
                    started && i === targetWordIndex
                      ? `px-1 rounded-md ${levelHighlightClass[currentLevel.key]}`
                      : "px-1"
                  }
                >
                  {w}
                  {i < arr.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          ) : (
            <p className="text-slate-500">Add script sentences or a script text to run this challenge.</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Step {Math.min(completed + (started ? 1 : 0), Math.max(totalRounds, 1))} of {Math.max(totalRounds, 1)}
          </div>
          <Button onClick={next} disabled={!started || !currentSentence}>
            Next
            <SkipForward className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <Progress value={totalRounds ? (completed / totalRounds) * 100 : 0} />

        {Array.isArray(exercise.tips) && exercise.tips.length > 0 && (
          <div className="mt-2 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <h4 className="text-sm font-semibold text-amber-900 mb-2">Tips</h4>
            <ul className="list-disc list-inside text-sm text-amber-900 space-y-1">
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
