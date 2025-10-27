
import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, SkipForward, RotateCcw } from "lucide-react";

const LEVELS = [1, 2, 3, 4, 5];
const STEP_MS = 100; // for progress smoothness
const LEVEL_DURATION_MS = 3500; // time per intensity level

const levelAdverbs = {
  1: "slightly",
  2: "noticeably",
  3: "genuinely",
  4: "deeply",
  5: "utterly"
};

// Special phrasing for anger (richer language)
function angerSentenceForLevel(level) {
  if (level === 1) return ["I'm ", " just a touch ", { word: "annoyed" }, " about what happened."];
  if (level === 2) return ["I'm ", " getting ", { word: "frustrated" }, " about what happened."];
  if (level === 3) return ["I'm ", " genuinely ", { word: "irritated" }, " by what happened."];
  if (level === 4) return ["I'm ", " really ", { word: "fuming" }, " about what happened."];
  return ["I'm ", " absolutely ", { word: "furious" }, " about what happened."]; // level 5
}

// Map emotion aliases to canonical keys
const aliasMap = {
  angry: 'anger', annoyed: 'anger', irritated: 'anger', furious: 'anger',
  joy: 'joy', happy: 'joy', happiness: 'joy', delighted: 'joy', thrilled: 'joy', ecstatic: 'joy',
  sadness: 'sadness', sad: 'sadness', upset: 'sadness', devastated: 'sadness', down: 'sadness',
  fear: 'fear', afraid: 'fear', anxious: 'fear', terrified: 'fear', worry: 'fear', worried: 'fear',
  surprise: 'surprise', surprised: 'surprise', astonished: 'surprise', shocked: 'surprise', startled: 'surprise',
  disgust: 'disgust', disgusted: 'disgust', revolted: 'disgust', grossed: 'disgust',
  calm: 'calm', relaxed: 'calm', serene: 'calm',
  excitement: 'excitement', excited: 'excitement', energized: 'excitement', thrilled: 'excitement',
  confidence: 'confidence', confident: 'confidence', assured: 'confidence', certain: 'confidence'
};

// Sentence builders for specific emotions (levels: 1..5) with more engaging phrasing
const specialEmotionBuilders = {
  anger: (level) => angerSentenceForLevel(level),
  joy: (level) => {
    if (level === 1) return ["I'm ", " quietly ", { word: "pleased" }, " about what happened."];
    if (level === 2) return ["I'm ", " noticeably ", { word: "cheerful" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "delighted" }, " about what happened."];
    if (level === 4) return ["I'm ", " radiantly ", { word: "happy" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "ecstatic" }, " about what happened."];
  },
  sadness: (level) => {
    if (level === 1) return ["I'm ", " a bit ", { word: "down" }, " about what happened."];
    if (level === 2) return ["I'm ", " feeling ", { word: "blue" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "upset" }, " about what happened."];
    if (level === 4) return ["I'm ", " deeply ", { word: "heartbroken" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "devastated" }, " about what happened."];
  },
  fear: (level) => {
    if (level === 1) return ["I'm ", " a bit ", { word: "uneasy" }, " about what happened."];
    if (level === 2) return ["I'm ", " clearly ", { word: "on edge" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "worried" }, " about what happened."];
    if (level === 4) return ["I'm ", " very ", { word: "afraid" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "terrified" }, " about what happened."];
  },
  surprise: (level) => {
    if (level === 1) return ["I'm ", " mildly ", { word: "surprised" }, " by what happened."];
    if (level === 2) return ["I'm ", " ", { word: "taken aback" }, " by what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "startled" }, " by what happened."];
    if (level === 4) return ["I'm ", " ", { word: "shocked" }, " by what happened."];
    return ["I'm ", " absolutely ", { word: "astonished" }, " by what happened."];
  },
  disgust: (level) => {
    if (level === 1) return ["I'm ", " slightly ", { word: "put off" }, " by what happened."];
    if (level === 2) return ["I'm ", " ", { word: "grossed out" }, " by what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "disgusted" }, " by what happened."];
    if (level === 4) return ["I'm ", " ", { word: "repulsed" }, " by what happened."];
    return ["I'm ", " absolutely ", { word: "revolted" }, " by what happened."];
  },
  calm: (level) => {
    if (level === 1) return ["I'm ", " a touch ", { word: "settled" }, " about what happened."];
    if (level === 2) return ["I'm ", " steady and ", { word: "composed" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "relaxed" }, " about what happened."];
    if (level === 4) return ["I'm ", " very ", { word: "centered" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "serene" }, " about what happened."];
  },
  excitement: (level) => {
    if (level === 1) return ["I'm ", " lightly ", { word: "excited" }, " about what happened."];
    if (level === 2) return ["I'm ", " clearly ", { word: "eager" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "energized" }, " about what happened."];
    if (level === 4) return ["I'm ", " really ", { word: "thrilled" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "exhilarated" }, " about what happened."];
  },
  confidence: (level) => {
    if (level === 1) return ["I'm ", " a bit ", { word: "tentative" }, " but steady about what happened."];
    if (level === 2) return ["I'm ", " growing ", { word: "confident" }, " about what happened."];
    if (level === 3) return ["I'm ", " genuinely ", { word: "assured" }, " about what happened."];
    if (level === 4) return ["I'm ", " very ", { word: "certain" }, " about what happened."];
    return ["I'm ", " absolutely ", { word: "unwavering" }, " about what happened."];
  }
};

function buildSentence(emotion, level) {
  const e = (emotion || "").toLowerCase().trim();
  const key = aliasMap[e] || e;
  const builder = specialEmotionBuilders[key];
  if (builder) return builder(level);
  // Generic fallback: "I'm [adverb] {emotion} about what happened."
  return ["I'm ", ` ${levelAdverbs[level]} `, { word: key || "emotional" }, " about what happened."];
}

// Emotion color palette for the highlighted word
const emotionColors = {
  anger: "bg-red-100 text-red-700",
  joy: "bg-yellow-100 text-yellow-800",
  sadness: "bg-blue-100 text-blue-700",
  fear: "bg-indigo-100 text-indigo-700",
  surprise: "bg-pink-100 text-pink-700",
  disgust: "bg-green-100 text-green-700",
  calm: "bg-teal-100 text-teal-700",
  excitement: "bg-orange-100 text-orange-700",
  confidence: "bg-emerald-100 text-emerald-700",
  default: "bg-slate-100 text-slate-700"
};

function RenderSentence({ parts, highlightClass }) {
  return (
    <p className="text-3xl md:text-4xl leading-snug text-slate-800 text-center">
      {parts.map((part, idx) => {
        if (typeof part === "string") return <span key={idx}>{part}</span>;
        if (part && typeof part === "object" && part.word) {
          return (
            <span
              key={idx}
              className={`px-2 py-1 mx-1 rounded-md font-semibold ${highlightClass || emotionColors.default}`}
            >
              {part.word}
            </span>
          );
        }
        return null;
      })}
    </p>
  );
}

export default function EmotionalProgressExercise({ exercise }) {
  const emotions = useMemo(() => {
    const list = Array.isArray(exercise?.tone_prompts) && exercise.tone_prompts.length > 0
      ? exercise.tone_prompts
      : ["anger"];
    return list;
  }, [exercise?.tone_prompts]);

  const [emotionIndex, setEmotionIndex] = useState(0);
  const [level, setLevel] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);

  // Auto-advance timer for levels
  useEffect(() => {
    if (isPaused) return;
    const levelTicks = LEVEL_DURATION_MS / STEP_MS;
    const decrement = 100 / levelTicks;

    const id = setInterval(() => {
      setProgress(prev => {
        if (prev <= decrement) {
          // move to next level
          setLevel(prevLevel => {
            if (prevLevel < 5) return prevLevel + 1;
            // wrap level and go to next emotion
            setEmotionIndex(prevEmotion => (prevEmotion + 1) % emotions.length);
            return 1;
          });
          return 100;
        }
        return prev - decrement;
      });
    }, STEP_MS);

    return () => clearInterval(id);
  }, [isPaused, emotions.length]);

  useEffect(() => {
    // reset progress when level or emotion changes
    setProgress(100);
  }, [level, emotionIndex]);

  const currentEmotion = emotions[emotionIndex];
  const key = (currentEmotion ? (currentEmotion + '').toLowerCase().trim() : '');
  const canonical = aliasMap[key] || key;
  const sentenceParts = buildSentence(currentEmotion, level);
  const highlightClass = emotionColors[canonical] || emotionColors.default;

  const onSliderChange = (vals) => {
    const v = Math.round(vals?.[0] || 1);
    setLevel(Math.min(5, Math.max(1, v)));
  };

  const nextEmotion = () => {
    setEmotionIndex((prev) => (prev + 1) % emotions.length);
    setLevel(1);
  };

  const resetExercise = () => {
    setEmotionIndex(0);
    setLevel(1);
    setIsPaused(false);
    setProgress(100);
  };

  return (
    <Card className="bg-white/95 backdrop-blur-md shadow-2xl">
      <CardHeader>
        <CardTitle className="text-xl mb-2">{exercise.title}</CardTitle>
        <p className="text-sm text-slate-600">{exercise.instructions}</p>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-slate-700">
              <div className="text-sm">Emotion</div>
              <div className="text-lg font-medium capitalize">{currentEmotion}</div>
            </div>
            <div className="flex-1 px-2">
              <Slider
                value={[level]}
                min={1}
                max={5}
                step={1}
                onValueChange={onSliderChange}
              />
              <div className="text-xs text-slate-500 mt-1 text-center">Intensity Level: {level}/5</div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setIsPaused(!isPaused)}>
                {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
                {isPaused ? "Resume" : "Pause"}
              </Button>
              <Button variant="outline" onClick={nextEmotion}>
                Next Emotion
                <SkipForward className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" onClick={resetExercise}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progress} className="h-2 w-full" />
          </div>
        </div>

        <div className="text-center min-h-[8rem] flex items-center justify-center bg-slate-100 p-8 rounded-lg">
          <RenderSentence parts={sentenceParts} highlightClass={highlightClass} />
        </div>
      </CardContent>
    </Card>
  );
}
