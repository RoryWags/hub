
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, SkipForward } from "lucide-react";

function parseInflectionText(text) {
  // Supports [up]...[/up], [down]...[/down], {up: ...}, {down: ...}
  const parts = [];
  let last = 0;
  const regex = /\[up\]([\s\S]*?)\[\/up\]|\[down\]([\s\S]*?)\[\/down\]|\{up:\s*([^}]+)\}|\{down:\s*([^}]+)\}/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      parts.push({ type: "normal", text: text.slice(last, m.index) });
    }
    const content = m[1] || m[2] || m[3] || m[4] || "";
    const kind = (m[1] || m[3]) ? "up" : "down";
    parts.push({ type: "inflection", inflection: kind, text: content });
    last = regex.lastIndex;
  }
  if (last < text.length) {
    parts.push({ type: "normal", text: text.slice(last) });
  }
  return parts;
}

const styleFor = (kind) =>
  kind === "up"
    ? "px-1 py-0.5 rounded-md bg-purple-100 text-purple-900 border-b-2 border-purple-500 font-semibold"
    : "px-1 py-0.5 rounded-md bg-orange-100 text-orange-900 border-b-2 border-orange-500 font-semibold";

export default function InflectionExercise({ exercise }) {
  const hasMultiple = Array.isArray(exercise.script_sentences) && exercise.script_sentences.length > 0;
  const [index, setIndex] = useState(0);

  const currentText = hasMultiple ? exercise.script_sentences[index] : (exercise.script_text || "");
  const paragraphs = (currentText || "")
    .split(/\n\s*\n|\[P\]/g)
    .filter((p) => p.trim().length > 0);

  // NEW: Support tags and [P] inside instructions as well
  const instructionParagraphs = (exercise.instructions || "")
    .split(/\n\s*\n|\[P\]/g)
    .filter((p) => p.trim().length > 0);

  const nextExample = () => {
    if (!hasMultiple) return;
    setIndex((i) => (i + 1) % exercise.script_sentences.length);
  };

  return (
    <Card className="bg-gradient-to-br from-slate-50 via-purple-50 to-amber-50 border-slate-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl text-slate-900">{exercise.title}</CardTitle>
            {exercise.instructions && (
              <div className="text-sm text-slate-600 mt-2 space-y-2">
                {instructionParagraphs.map((para, pIdx) => {
                  const parts = parseInflectionText(para);
                  return (
                    <p key={pIdx} className="whitespace-pre-wrap">
                      {parts.map((part, i) =>
                        part.type === "normal" ? (
                          <span key={i}>{part.text}</span>
                        ) : (
                          <span key={i} className={styleFor(part.inflection)}>
                            {part.text}
                          </span>
                        )
                      )}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
          {hasMultiple && (
            <Button onClick={nextExample} variant="outline" size="sm" className="bg-white hover:bg-slate-50">
              <SkipForward className="w-4 h-4 mr-2" />
              Try Another Example
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-slate-600" />
          <h4 className="text-sm font-semibold text-slate-800">Performance Script</h4>
        </div>
        <div className="bg-white rounded-lg p-6 border-l-4 border-slate-500 shadow-inner min-h-[10rem]">
          <div className="space-y-4 text-2xl text-center leading-relaxed font-medium">
            {paragraphs.length > 0 ? (
              paragraphs.map((para, pIdx) => {
                const parts = parseInflectionText(para);
                return (
                  <p key={pIdx} className="whitespace-pre-wrap">
                    {parts.map((part, i) =>
                      part.type === "normal" ? (
                        <span key={i} className="text-slate-800">{part.text}</span>
                      ) : (
                        <span key={i} className={styleFor(part.inflection)}>{part.text}</span>
                      )
                    )}
                  </p>
                );
              })
            ) : (
              <p className="text-slate-500">No script available.</p>
            )}
          </div>
        </div>
        {exercise.tips && exercise.tips.length > 0 && (
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <h4 className="text-sm font-medium text-slate-700 mb-2">Tips</h4>
            <ul className="text-sm text-slate-600 space-y-1">
              {exercise.tips.map((t, idx) => <li key={idx}>• {t}</li>)}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
