
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Exact style specs provided by user
const colorMap = {
  blue: {
    bg: "#EBF5FF",
    text: "#3372B0",
    name: "Slow Down",
    desc: "Reduce pace, be deliberate"
  },
  green: {
    bg: "#E6FFFA",
    text: "#2E856E",
    name: "Speed Up",
    desc: "Increase pace, build energy"
  },
  // Keep other colors subtle but unused here
  red: { bg: "#FEE2E2", text: "#B91C1C" },
  orange: { bg: "#FFEDD5", text: "#C2410C" },
  purple: { bg: "#EDE9FE", text: "#6D28D9" },
  yellow: { bg: "#FEF9C3", text: "#A16207" }
};

// Parse [blue]...[/blue], [green]...[/green], plus plain text
const parseColorCodedText = (text) => {
  const regex = /\[(\w+)\](.*?)\[\/\1\]|([^\[\]]+)/g;
  let match;
  const segments = [];
  while ((match = regex.exec(text)) !== null) {
    if (match[1]) {
      segments.push({ type: match[1], content: match[2] });
    } else if (match[3]) {
      segments.push({ type: 'normal', content: match[3] });
    }
  }
  return segments;
};

export default function ColorCodedExercise({ exercise }) {
  if (!exercise) return null;

  return (
    <Card className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl text-slate-800 mb-2 font-medium">{exercise.title}</CardTitle>
            <div className="flex gap-2">
              <Badge>{exercise.category}</Badge>
              <Badge variant="secondary">{exercise.difficulty}</Badge>
              <Badge variant="outline" className="text-cyan-600 border-cyan-300">Color-Coded</Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <style>
          {`
            .reading-font {
              font-family: Inter, "SF Pro Text", "SF Pro", Roboto, system-ui, -apple-system, "Segoe UI", sans-serif !important;
            }
            .highlight-chip {
              border-radius: 6px;
              padding: 4px 8px;
              box-shadow: 0 1px 2px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.08);
            }
          `}
        </style>

        {exercise.instructions &&
        <div className="mb-6">
            <h3 className="text-lg font-medium text-slate-700 mb-2">Instructions:</h3>
            <p className="text-slate-600 leading-relaxed">{exercise.instructions}</p>
          </div>
        }

        {exercise.script_text &&
        <div className="bg-slate-50/50 rounded-lg p-6 border">
            <h3 className="text-lg font-medium text-slate-700 mb-3">Performance Script:</h3>
            <div className="space-y-4 reading-font">
              {exercise.script_text.
            split(/\[P\]/g).
            filter(Boolean).
            map((paragraph, pIndex) =>
            <p key={pIndex} className="text-lg font-medium leading-10" style={{ color: '#2D3748' }}>
                    {parseColorCodedText(paragraph).map((segment, sIndex) => {
                const info = colorMap[segment.type];
                if (info) {
                  return (
                    <span
                      key={sIndex} className="px-1 py-0.5 rounded-md transition-all duration-300 bg-green-100 text-green-900 border-b-2 border-green-500 font-semibold"

                      style={{
                        backgroundColor: info.bg,
                        color: info.text
                      }}>

                            {segment.content}
                          </span>);

                }
                return <span key={sIndex}>{segment.content}</span>;
              })}
                  </p>
            )
            }
            </div>
          </div>
        }
      </CardContent>
    </Card>);

}