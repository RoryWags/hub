
import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Megaphone, VolumeX, RotateCcw, SkipForward } from "lucide-react";

function toSentences(text) {
  if (!text) return [];
  return text.split(/(?<=[.!?])\s+|\n+/g).map(s => s.trim()).filter(Boolean);
}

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

function pickTargets(words, desired = 3) {
  const candidates = [];
  for (let i = 0; i < words.length; i++) {
    const norm = normalizeWord(words[i]);
    if (norm && !STOPWORDS.has(norm) && norm.length > 3) candidates.push(i);
  }
  if (candidates.length === 0) return [Math.max(0, Math.floor(words.length / 2))];
  const result = [];
  const step = Math.max(1, Math.floor(candidates.length / desired));
  for (let i = 0; i < candidates.length && result.length < desired; i += step) {
    result.push(candidates[i]);
  }
  return result.length ? result : [candidates[0]];
}

function buildPhrases(exercise) {
  const explicit = Array.isArray(exercise.script_sentences)
    ? exercise.script_sentences.filter(Boolean)
    : [];
  if (explicit.length > 0) return explicit;
  const split = toSentences(exercise.script_text || "");
  if (split.length > 0) return split;
  return [
    "Softly mark the secret, then let a key word ring to land the reveal.",
    "Lower your voice to plant a hint, raise it to spotlight the truth.",
    "Whisper the doubt, amplify the decision to show resolve.",
    "Quietly set the stakes, then power the turning point.",
    "Understate setup words and lift the pivotal ones.",
    "A hush builds tension; a burst carries momentum forward."
  ];
}

// Levenshtein distance calculation
function levenshtein(a, b) {
  const s = (a || "").toLowerCase();
  const t = (b || "").toLowerCase();
  const m = s.length, n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,      // deletion
        dp[i][j - 1] + 1,      // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return dp[m][n];
}

// Parse explicit markup: {+word} => louder (red), {-word} => quieter (yellow).
// Supports multi-word inside braces: {+very important} marks each contained word.
function parseExplicitMarkup(sentence) {
  const matches = Array.from(sentence.matchAll(/\{([+\-])([^}]+)\}/g));
  const cleaned = sentence.replace(/\{([+\-])([^}]+)\}/g, (_, __, inner) => inner);
  const words = cleaned.split(/\s+/).filter(Boolean);

  const used = new Set();
  const targets = [];

  const findNextIndexExact = (needle) => {
    const parts = needle.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return -1;
    // try to match sequence
    for (let i = 0; i < words.length; i++) {
      if (used.has(i)) continue; // Skip already used words for exact phrase matching
      const first = normalizeWord(words[i]);
      if (first !== normalizeWord(parts[0])) continue;
      // Try to match subsequent words if any
      let ok = true;
      for (let j = 1; j < parts.length; j++) {
        if (i + j >= words.length) { ok = false; break; }
        if (normalizeWord(words[i + j]) !== normalizeWord(parts[j])) { ok = false; break; }
      }
      if (ok) return i;
    }
    return -1;
  };

  const findNextIndexFuzzy = (needle) => {
    const parts = needle.split(/\s+/).filter(Boolean);
    if (parts.length !== 1) return -1; // Fuzzy matching only for single-word marks
    const target = normalizeWord(parts[0]);
    if (!target) return -1;

    let bestIdx = -1;
    let bestScore = Infinity; // Levenshtein distance

    for (let i = 0; i < words.length; i++) {
      if (used.has(i)) continue; // Skip already used words
      const currentWordNorm = normalizeWord(words[i]);
      if (!currentWordNorm) continue;

      if (currentWordNorm === target) {
        // Exact match found, prioritize over fuzzy
        return i;
      }

      const d = levenshtein(currentWordNorm, target);
      if (d < bestScore) {
        bestScore = d;
        bestIdx = i;
      }
    }
    // Accept small typos, e.g., "cleary" vs "clearly" has distance 1.
    // Threshold of 2 seems reasonable for minor typos.
    return bestScore <= 2 ? bestIdx : -1;
  };

  matches.forEach((m) => {
    const sign = m[1] === "+" ? "loud" : "quiet";
    const text = (m[2] || "").trim();
    if (!text) return;

    const textParts = text.split(/\s+/).filter(Boolean);
    let startIdx = -1;

    // First, try exact phrase match
    startIdx = findNextIndexExact(text);

    // If exact phrase match not found and it's a single word, try fuzzy match
    if (startIdx < 0 && textParts.length === 1) {
      startIdx = findNextIndexFuzzy(text);
    }

    if (startIdx >= 0) {
      if (textParts.length > 1) {
        // Multi-word phrase matched (only via exact match)
        for (let k = 0; k < textParts.length; k++) {
          const idx = startIdx + k;
          if (idx < words.length && !used.has(idx)) {
            used.add(idx);
            targets.push({ index: idx, mode: sign });
          }
        }
      } else {
        // Single word matched (either exact or fuzzy)
        if (!used.has(startIdx)) {
          used.add(startIdx);
          targets.push({ index: startIdx, mode: sign });
        }
      }
    }
  });

  // Ensure targets are ordered by index
  targets.sort((a, b) => a.index - b.index);
  return { words, targets };
}

export default function LevelRollerCoaster({ exercise }) {
  const sentences = useMemo(() => buildPhrases(exercise), [exercise]);

  // Precompute words and explicit targets for each sentence
  const parsed = useMemo(() => sentences.map(parseExplicitMarkup), [sentences]);
  const wordsBySentence = parsed.map(p => p.words);
  const explicitTargetsBySentence = parsed.map(p => p.targets);

  // When no explicit targets, compute auto targets and alternate loud/quiet across them
  const autoTargetsBySentence = useMemo(
    () => wordsBySentence.map(words => pickTargets(words, 3)),
    [wordsBySentence]
  );

  const [started, setStarted] = useState(false);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [targetStep, setTargetStep] = useState(0); // keep for compatibility (unused now)

  const currentWords = wordsBySentence[sentenceIndex] || [];
  const explicitTargets = explicitTargetsBySentence[sentenceIndex] || [];
  const isExplicit = explicitTargets.length > 0;
  const autoTargets = autoTargetsBySentence[sentenceIndex] || [0];

  // Strong highlight per mode (used when started)
  const strongClassForMode = (mode) =>
    mode === "loud"
      ? "bg-red-100 text-red-900 border-b-2 border-red-500"
      : "bg-yellow-100 text-yellow-900 border-b-2 border-yellow-500";

  // Steps/progress are per sentence now
  const totalStepsAll = sentences.length;
  const completedSoFar = Math.min(sentenceIndex + (started ? 1 : 0), totalStepsAll);

  // Next now moves to the next sentence (not next word)
  const next = () => {
    if (!started) return;
    const nextSentence = sentenceIndex + 1;
    if (nextSentence >= sentences.length) {
      setStarted(false);
      return;
    }
    setSentenceIndex(nextSentence);
    setTargetStep(0); // Reset targetStep as we move to a new sentence
  };

  const reset = () => {
    setStarted(false);
    setSentenceIndex(0);
    setTargetStep(0); // Reset targetStep
  };

  const start = () => {
    setStarted(true);
    setSentenceIndex(0);
    setTargetStep(0); // Reset targetStep
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-slate-800 font-medium">{exercise.title}</CardTitle>
            <p className="text-slate-600 mt-2">
              Read each sentence; the highlighted words change volume. Red = louder, Yellow = quieter. Click Next to move to the next sentence.
            </p>
          </div>
          <div className="flex gap-2">
            {!started ? (
              <Button onClick={start}>
                Start
              </Button>
            ) : (
              <Button variant="outline" onClick={reset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 text-red-800 border border-red-200">
            <Megaphone className="w-4 h-4" /> Louder (red)
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-yellow-50 text-yellow-800 border border-yellow-200">
            <VolumeX className="w-4 h-4" /> Quieter (yellow)
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Admin tip: In Dashboard → Data → Exercise → script_sentences or script_text, mark louder as <code className="px-1 py-0.5 bg-slate-100 rounded">{'{+word}'}</code> and quieter as <code className="px-1 py-0.5 bg-slate-100 rounded">{'{-word}'}</code>. Example: “Speak <code className="px-1 py-0.5 bg-slate-100 rounded">{'{+clearly}'}</code> and <code className="px-1 py-0.5 bg-slate-100 rounded">{'{-slowly}'}</code> at first.”
        </p>

        <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
          <p className="text-2xl leading-relaxed text-center font-medium text-slate-800">
            {currentWords.map((w, i, arr) => {
              // When not started: soft preview highlight of all targets
              if (!started) {
                if (isExplicit) {
                  const t = explicitTargets.find(t => t.index === i);
                  const previewClass = t
                    ? (t.mode === "loud"
                        ? "bg-red-50 text-red-800 border border-red-200 rounded"
                        : "bg-yellow-50 text-yellow-800 border border-yellow-200 rounded")
                    : "";
                  return (
                    <span key={i} className={`px-1 ${previewClass}`}>
                      {w}{i < arr.length - 1 ? " " : ""}
                    </span>
                  );
                } else {
                  // For auto-targets preview, apply the alternating soft highlights
                  const idx = (autoTargets || []).indexOf(i);
                  const previewClass =
                    idx !== -1
                      ? (idx % 2 === 0
                          ? "bg-red-50 text-red-800 border border-red-200 rounded"
                          : "bg-yellow-50 text-yellow-800 border border-yellow-200 rounded")
                      : "";
                  return (
                    <span key={i} className={`px-1 ${previewClass}`}>
                      {w}{i < arr.length - 1 ? " " : ""}
                    </span>
                  );
                }
              }

              // When started: strong highlight for ALL target words in this sentence
              if (isExplicit) {
                const t = explicitTargets.find(t => t.index === i);
                const strong = t ? strongClassForMode(t.mode) : "";
                return (
                  <span key={i} className={`px-1 ${strong}`}>
                    {w}{i < arr.length - 1 ? " " : ""}
                  </span>
                );
              } else {
                // For auto-targets, apply alternating strong highlights
                const idx = (autoTargets || []).indexOf(i);
                const mode = idx !== -1 && idx % 2 === 0 ? "loud" : idx !== -1 ? "quiet" : null;
                const strong = mode ? strongClassForMode(mode) : "";
                return (
                  <span key={i} className={`px-1 ${strong}`}>
                    {w}{i < arr.length - 1 ? " " : ""}
                  </span>
                );
              }
            })}
          </p>
        </div>

        {!started && (
          <div className="text-xs text-slate-500 text-center">
            Preview: Marked words are shown. Press Start to practice this sentence, then Next to move to the next sentence.
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Sentence {Math.min(sentenceIndex + 1, totalStepsAll)} of {totalStepsAll}
          </div>
          <Button onClick={next}>
            Next
            <SkipForward className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <Progress value={totalStepsAll ? (completedSoFar / totalStepsAll) * 100 : 0} />
      </CardContent>
    </Card>
  );
}
