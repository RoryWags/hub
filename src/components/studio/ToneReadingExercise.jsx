
import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Info, Megaphone, VolumeX, Pause } from "lucide-react";

// Preserve author-intended paragraphs
function splitParagraphs(text) {
  if (!text) return [];
  return text.
  split(/\n\s*\n/g).
  map((p) => p.trim()).
  filter(Boolean);
}

// Parse [loud], [quiet], [/loud], [/quiet], and [P] as a paragraph break.
// Robust tokenization: detect tags even when attached to punctuation.
function parseToneTags(block) {
  const tokens = [];
  const re = /(\[loud\]|\[quiet\]|\[\/loud\]|\[\/quiet\]|\[P\]|[^\S\r\n]+|[^\s\[]+)/gi;
  let match;
  let mode = null; // 'loud' | 'quiet' | null

  while ((match = re.exec(block)) !== null) {
    const tok = match[0];

    // Keep spaces so text wraps naturally
    if (/^[^\S\r\n]+$/.test(tok)) {
      tokens.push({ text: tok, isSpace: true });
      continue;
    }

    if (/^\[loud\]$/i.test(tok)) {
      mode = 'loud';
      continue;
    }
    if (/^\[quiet\]$/i.test(tok)) {
      mode = 'quiet';
      continue;
    }
    if (/^\[\/loud\]$/i.test(tok) || /^\[\/quiet\]$/i.test(tok)) {
      mode = null;
      continue;
    }
    if (/^\[P\]$/i.test(tok)) {
      // Start a new paragraph and reset mode
      tokens.push({ isBreak: true });
      mode = null;
      continue;
    }

    tokens.push({ text: tok, mode });
  }
  return tokens;
}

export default function ToneReadingExercise({ exercise }) {
  // Prefer full script_text; fallback to script_sentences joined
  const paragraphs = useMemo(() => {
    const text = exercise.script_text || "";
    const fromText = splitParagraphs(text);
    if (fromText.length > 0) return fromText;

    const sentences = Array.isArray(exercise.script_sentences) ?
    exercise.script_sentences.filter(Boolean) :
    [];
    if (sentences.length > 0) return [sentences.join(" ")];

    return [
    "Speak [loud] clearly and [quiet] slowly at first. [P] Then return to neutral.",
    "[quiet] Lower your volume for reflective ideas, [loud] then lift key words to spotlight them."];

  }, [exercise]);

  const tokensPerParagraph = useMemo(() => paragraphs.map((p) => parseToneTags(p)), [paragraphs]);

  // After tokensPerParagraph, split into display paragraphs wherever [P] appears.
  const displayParagraphs = useMemo(() => {
    const out = [];
    tokensPerParagraph.forEach((tokens) => {
      let current = [];
      tokens.forEach((t) => {
        if (t.isBreak) {
          if (current.length > 0) out.push(current);
          current = [];
        } else {
          current.push(t);
        }
      });
      if (current.length > 0) out.push(current);
    });
    return out;
  }, [tokensPerParagraph]);

  // Update the highlight style to match Pace Game V2 pills (but red/yellow)
  const getVolumeStyles = (mode) => {
    if (mode === "loud") {
      // red pill
      return "inline-block rounded-md bg-red-100 text-red-900 ring-1 ring-red-200 px-1.5 py-0.5";
    }
    if (mode === "quiet") {
      // yellow pill
      return "inline-block rounded-md bg-yellow-100 text-yellow-900 ring-1 ring-yellow-200 px-1.5 py-0.5";
    }
    return "";
  };

  const instructions = exercise.instructions || "Read the script and adjust your volume according to the color codes: red = louder, yellow = quieter. Pause briefly at [P] markers.";

  return (
    <Card className="bg-gradient-to-br from-slate-50 via-yellow-50 to-rose-50 border-slate-200">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl mb-2 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-slate-600" />
              {exercise.title || "Tone Reading"}
            </CardTitle>
            <div className="flex gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 text-red-800 border border-red-200 text-xs">
                <Megaphone className="w-4 h-4" /> Louder
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-yellow-50 text-yellow-800 border border-yellow-200 text-xs">
                <VolumeX className="w-4 h-4" /> Quieter
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 text-slate-700 border border-slate-200 text-xs">
                <Pause className="w-4 h-4" /> [P] Pause
              </span>
            </div>
          </div>
          <BookOpen className="w-6 h-6 text-slate-400" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Instructions
          </h4>
          <p className="text-slate-700 leading-relaxed">{instructions}</p>
          <p className="text-xs text-slate-500 mt-2">
            Tip: Use script_text (recommended) and insert tags [loud] ... [/loud], [quiet] ... [/quiet], and [P] for pauses.
            Example: <code className="ml-1 px-1 py-0.5 bg-slate-100 rounded">[loud]Speak clearly[/loud] and [quiet]slowly[/quiet] [P] then continue.</code>
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Performance Script
            </h4>
          </div>

          <div className="bg-slate-50 rounded-lg p-6 border-l-4 border-slate-500 shadow-inner min-h-[10rem]">
            {/* Ensure left-aligned, natural wrapping; prevent overflow */}
            <div className="space-y-4 text-2xl text-left leading-relaxed font-medium overflow-hidden break-words">
              {displayParagraphs.length > 0 ?
              displayParagraphs.map((tokens, pIdx) =>
              <p key={pIdx} className="text-2xl text-lg whitespace-normal">
                    {tokens.map((t, i) => {
                  if (t.isSpace) {
                    // Normal collapsible space
                    return <span key={i}>{" "}</span>;
                  }
                  const cls =
                  t.mode === "loud" ?
                  "inline-block rounded-md bg-red-100 text-red-900 ring-1 ring-red-200 px-1.5 py-0.5" :
                  t.mode === "quiet" ?
                  "inline-block rounded-md bg-yellow-100 text-yellow-900 ring-1 ring-yellow-200 px-1.5 py-0.5" :
                  "";
                  if (cls) {
                    return (
                      <span key={i} className={cls}>
                            {t.text}
                          </span>);

                  }
                  return (
                    <span key={i} className="text-slate-800">
                          {t.text}
                        </span>);

                })}
                  </p>
              ) :

              <p className="text-slate-500">No script available.</p>
              }
            </div>
          </div>
        </div>
      </CardContent>
    </Card>);

}