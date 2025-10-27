import React from 'react';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Mic, Square, Play, Pause, RotateCcw, Volume2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function AudioControls({
  isRecording,
  recordingTime,
  audioUrl,
  isPlaying,
  progress,
  duration,
  volume,
  onStartRecording,
  onStopRecording,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onReset,
}) {
  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderInitialState = () => (
    <div className="flex flex-col items-center justify-center p-4 text-center">
      <Button
        onClick={onStartRecording}
        size="lg"
        className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 shadow-md mb-3"
      >
        <Mic className="w-7 h-7" />
      </Button>
      <p className="font-medium text-sm text-slate-700">Ready to Record</p>
    </div>
  );

  const renderRecordingState = () => (
    <div className="flex flex-col items-center justify-center p-4 text-center">
       <Button
        onClick={onStopRecording}
        size="lg"
        variant="outline"
        className="w-16 h-16 rounded-full border-red-600 text-red-600 hover:bg-red-50 shadow-md mb-3"
      >
        <Square className="w-7 h-7 fill-current" />
      </Button>
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
        <p className="font-medium text-sm text-red-600">Recording: {formatTime(recordingTime)}</p>
      </div>
    </div>
  );

  const renderPlaybackState = () => (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button onClick={onPlayPause} size="icon" className="rounded-full w-10 h-10 flex-shrink-0">
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </Button>
        <div className="flex-1 flex items-center gap-2">
          <span className="text-xs font-mono text-slate-600">{formatTime(progress)}</span>
          <Slider
            value={[progress]}
            max={duration}
            step={0.1}
            onValueChange={([value]) => onSeek(value)}
            className="flex-1"
          />
          <span className="text-xs font-mono text-slate-600">{formatTime(duration)}</span>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <Button onClick={onReset} variant="ghost" size="sm" className="text-slate-600 hover:text-slate-800">
          <RotateCcw className="w-3 h-3 mr-1.5" />
          Record Again
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="w-8 h-8">
              <Volume2 className="w-4 h-4 text-slate-600" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-32 p-2">
            <Slider
              value={[volume]}
              onValueChange={([value]) => onVolumeChange(value)}
              max={1}
              min={0}
              step={0.1}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {!audioUrl && !isRecording && renderInitialState()}
      {isRecording && renderRecordingState()}
      {audioUrl && !isRecording && renderPlaybackState()}
    </div>
  );
}