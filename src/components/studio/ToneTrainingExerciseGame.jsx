import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, RotateCcw, Trophy, Target, SkipForward } from "lucide-react";

/**
 * Parse tone tags and produce a flat token list + paragraphs for display.
 * Supported tags:
 *   [emph]...[/emph], [soft]...[/soft], {emph: ...}, {soft: ...}
 * Paragraph breaks: blank line or [P]
 */
function splitParagraphs(text) {
  return (text || "")
    .split(/\n\s*\n|\[P\]/g)
    .map((p) => p.trim())
    .filter(Boolean);
}

function parseToneSegments(text) {
  const parts = [];
  let last = 0;
  const regex = /\[emph\]([\s\S]*?)\[\/emph\]|\[soft\]([\s\S]*?)\[\/soft\]|\{emph:\s*([^}]+)\}|\{soft:\s*([^}]+)\}/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      parts.push({ type: "normal", text: text.slice(last, m.index) });
    }
    const content = m[1] || m[2] || m[3] || m[4] || "";
    const kind = (m[1] || m[3]) ? "emph" : "soft";
    parts.push({ type: "marked", tag: kind, text: content });
    last = regex.lastIndex;
  }
  if (last < text.length) {
    parts.push({ type: "normal", text: text.slice(last) });
  }
  return parts;
}

function toTokenStream(paragraphs) {
  const tokens = [];
  paragraphs.forEach((para, pIndex) => {
    const segs = parseToneSegments(para);
    segs.forEach((seg) => {
      // Split by spaces but keep punctuation attached for simplicity
      const words = seg.text.split(/\s+/).filter(Boolean);
      words.forEach((w, idx) => {
        tokens.push({
          text: w,
          tag: seg.type === "marked" ? seg.tag : null, // "emph" | "soft" | null
          pIndex,
        });
        // Insert implicit space token between words for rendering spacing
        if (idx < words.length - 1) {
          tokens.push({ text: " ", tag: null, pIndex, spacer: true });
        }
      });
    });
    // Paragraph separator marker for rendering
    if (pIndex < paragraphs.length - 1) {
      tokens.push({ text: "\n", tag: null, pIndex, paragraphBreak: true });
    }
  });
  return tokens;
}

const badgeClass = (tag) =>
  tag === "emph"
    ? "bg-red-100 text-red-800 border-red-300"
    : "bg-yellow-100 text-yellow-800 border-yellow-300";

const wordClass = (token, isActive) => {
  const base = "inline-block px-0.5 rounded-md";
  const activeRing = isActive ? " ring-2 ring-offset-2 ring-rose-400" : "";
  if (token.tag === "emph") {
    return `${base} bg-red-100 text-red-900 border-b-2 border-red-500${activeRing}`;
  }
  if (token.tag === "soft") {
    return `${base} bg-yellow-100 text-yellow-900 border-b-2 border-yellow-500${activeRing}`;
  }
  return isActive ? `inline-block px-0.5 rounded-md bg-slate-100${activeRing}` : "";
};

export default function ToneTrainingExerciseGame({ exercise }) {
  const hasMultiple = Array.isArray(exercise.script_sentences) && exercise.script_sentences.length > 0;
  const [sentenceIndex, setSentenceIndex] = useState(0);

  // Build the working text (single paragraph set) for the current round
  const currentText = useMemo(() => {
    if (hasMultiple) return exercise.script_sentences[sentenceIndex] || "";
    return exercise.script_text || "";
  }, [exercise.script_sentences, exercise.script_text, hasMultiple, sentenceIndex]);

  const paragraphs = useMemo(() => splitParagraphs(currentText), [currentText]);
  const tokens = useMemo(() => toTokenStream(paragraphs), [paragraphs]);

  // Game state
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(180);
  const [cursor, setCursor] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [finished, setFinished] = useState(false);

  const intervalRef = useRef(null);
  const scoredForIndexRef = useRef(new Set()); // Prevent scoring twice on same token

  const msPerWord = useMemo(() => {
    const w = Math.max(60, Math.min(300, wpm));
    return Math.round(60000 / w);
  }, [wpm]);

  const startRound = () => {
    resetRound(false);
    setIsPlaying(true);
  };

  const resetRound = (hard = true) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
    setCursor(0);
    setCorrect(0);
    setMisses(0);
    setStreak(0);
    setAttempted(0);
    setFinished(false);
    scoredForIndexRef.current = new Set();
    if (hard && hasMultiple) {
      setSentenceIndex((i) => (i + 1) % exercise.script_sentences.length);
    }
  };

  const stopRound = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
    setFinished(true);
  };

  // Advance cursor on timer
  useEffect(() => {
    if (!isPlaying || tokens.length === 0) return;
    intervalRef.current = setInterval(() => {
      setCursor((i) => {
        const next = i + 1;
        if (next >= tokens.length) {
          // Reached the end
          clearInterval(intervalRef.current);
          setIsPlaying(false);
          setFinished(true);
          return i; // stay at last index for display
        }
        return next;
      });
    }, msPerWord);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, tokens.length, msPerWord]);

  // Handle key presses: E -> emphasis hit, S -> soft hit
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!isPlaying) return;
      const key = e.key.toLowerCase();
      const expectedTag = key === "e" ? "emph" : key === "s" ? "soft" : null;
      if (!expectedTag) return;

      // Score against the current token only
      const t = tokens[cursor];
      if (!t || t.spacer || t.paragraphBreak) return;

      setAttempted((a) => a + 1);

      if (t.tag === expectedTag && !scoredForIndexRef.current.has(cursor)) {
        scoredForIndexRef.current.add(cursor);
        setCorrect((c) => c + 1);
        setStreak((s) => {
          const ns = s + 1;
          setBestStreak((b) => Math.max(b, ns));
          return ns;
        });
      } else {
        setMisses((m) => m + 1);
        setStreak(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPlaying, tokens, cursor]);

  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const requiredTargets = useMemo(() => tokens.filter((t) => t.tag).length, [tokens]);

  const nextExample = () => {
    resetRound(false);
    if (hasMultiple) {
      setSentenceIndex((i) => (i + 1) % exercise.script_sentences.length);
    }
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="text-2xl text-slate-800">{exercise.title || "Tone Training Game"}</CardTitle>
            {exercise.instructions && (
              <p className="text-sm text-slate-600 mt-2">
                {exercise.instructions}
              </p>
            )}
          </div>
          {hasMultiple && (
            <Button onClick={nextExample} variant="outline" size="sm" className="bg-white hover:bg-slate-50">
              <SkipForward className="w-4 h-4 mr-2" />
              Next Example
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-slate-50 rounded-lg border">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-slate-600" />
            <div className="text-sm text-slate-700">
              Hit E on red words (Emphasise) • Hit S on yellow words (Softer)
            </div>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="w-full md:w-64">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Speed</span>
                <span>{wpm} wpm</span>
              </div>
              <Slider
                value={[wpm]}
                min={60}
                max={300}
                step={5}
                onValueChange={(v) => setWpm(v[0])}
              />
            </div>

            {!isPlaying ? (
              <Button onClick={startRound} className="bg-rose-600 hover:bg-rose-700">
                <Play className="w-4 h-4 mr-2" />
                Start
              </Button>
            ) : (
              <Button onClick={() => setIsPlaying(false)} variant="secondary">
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
            )}
            <Button variant="outline" onClick={() => resetRound(false)}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>

        {/* Script Display */}
        <div className="bg-slate-50 rounded-lg p-6 border-l-4 border-slate-500 shadow-inner min-h-[10rem]">
          <div className="text-xl md:text-2xl leading-relaxed font-medium">
            {tokens.length === 0 ? (
              <p className="text-slate-500">No script available.</p>
            ) : (
              <div>
                {tokens.map((t, i) => {
                  if (t.paragraphBreak) {
                    return <div key={`br-${i}`} className="h-4" />;
                  }
                  if (t.spacer) {
                    return <span key={`sp-${i}`}> </span>;
                  }
                  const active = i === cursor && isPlaying;
                  return (
                    <span key={`w-${i}`} className={wordClass(t, active)}>
                      {t.text}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg border bg-white">
            <div className="text-xs text-slate-500">Targets in Script</div>
            <div className="text-xl font-semibold">{requiredTargets}</div>
          </div>
          <div className="p-3 rounded-lg border bg-white">
            <div className="text-xs text-slate-500">Hits</div>
            <div className="text-xl font-semibold text-emerald-700">{correct}</div>
          </div>
          <div className="p-3 rounded-lg border bg-white">
            <div className="text-xs text-slate-500">Misses</div>
            <div className="text-xl font-semibold text-rose-700">{misses}</div>
          </div>
          <div className="p-3 rounded-lg border bg-white">
            <div className="text-xs text-slate-500">Accuracy</div>
            <div className="text-xl font-semibold">{accuracy}%</div>
          </div>
        </div>

        {/* Streak & Finish */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            Streak: <span className="font-semibold">{streak}</span> • Best:{" "}
            <span className="font-semibold">{bestStreak}</span>
          </div>
          {finished && (
            <div className="flex items-center gap-2 text-slate-700">
              <Trophy className="w-4 h-4 text-amber-500" />
              Round complete! Replay, adjust speed, or try another example.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}