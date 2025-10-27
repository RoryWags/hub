
import React, { useState, useEffect, useRef } from 'react';
import { Exercise } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mic, Rocket, Paintbrush } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { cachedList } from "@/components/utils/entityCache";

import ExerciseDisplay from '../components/studio/ExerciseDisplay';
import AudioControls from '../components/studio/AudioControls';
import GameNavigationCard from '../components/studio/GameNavigationCard';
import ColorGuideDisplay from '../components/studio/ColorGuideDisplay';
import PaceGuideDisplay from '../components/studio/PaceGuideDisplay';
import InflectionGuideDisplay from '../components/studio/InflectionGuideDisplay';
import ToneGuideDisplay from '../components/studio/ToneGuideDisplay';


const gameTypes = [
  'tone_wheel', 'subtext_wheel', 'interactive_annotation', 'visual_pacer',
  'pace_assessment', 'pace_game', 'emotion_switch_game', 'rhythm_metronome_game',
  'punctuation_master_game', 'inflection_rollercoaster', 'traffic_light_reading',
  'crescendo_text', 'emphasis_training', 'emotional_progress'];


const getCategoryPageInfo = (category) => {
  const map = {
    pace: { pageName: 'PracticePaceTraining', title: 'Pace Training' },
    tone: { pageName: 'PracticeToneVoice', title: 'Tone & Voice' },
    inflection: { pageName: 'PracticeInflectionPitch', title: 'Inflection & Pitch' },
    emotion: { pageName: 'PracticeEmotionalRange', 'title': 'Emotional Range' },
    dialogue: { pageName: 'PracticeDialogueCharacter', title: 'Dialogue & Character' }
  };
  return map[category] || { pageName: 'PracticeHub', title: 'Practice Hub' };
};

export default function Studio() {
  const [exercise, setExercise] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isLoading, setIsLoading] = useState(true);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null); // Properly initialize timerRef
  const audioRef = useRef(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const exerciseId = urlParams.get('exercise');

    if (exerciseId) {
      loadExercise(exerciseId);
    } else {
      setIsLoading(false);
    }
  }, []);

  const loadExercise = async (exerciseId) => {
    try {
      const exercises = await cachedList(Exercise, "Exercise:list:all");
      const foundExercise = exercises.find((ex) => ex.id === exerciseId);
      setExercise(foundExercise); // Directly set the exercise from the database
    } catch (error) {
      console.error("Error loading exercise:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (value) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setAudioProgress(value);
    }
  };

  const handleResetRecording = () => {
    stopRecording();
    setAudioUrl(null);
    setIsPlaying(false);
    setRecordingTime(0);
    setAudioProgress(0);
    setAudioDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleNextExercise = (nextExercise) => {
    setExercise(nextExercise); // Directly set the next exercise
    // Reset audio state
    handleResetRecording();
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop(); // Ensure recorder is stopped on unmount
      }
    };
  }, [audioUrl]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading exercise...</div>
      </div>);

  }

  if (!exercise) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-900 flex items-center justify-center">
        <Card className="bg-slate-800/50 backdrop-blur-xl border-blue-500/30 text-white text-center p-8">
          <CardContent>
            <h2 className="text-2xl font-bold mb-4">No Exercise Selected</h2>
            <p className="mb-6">Please select an exercise from the Practice Hub to begin training.</p>
            <Link to={createPageUrl('PracticeHub')}>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Go to Practice Hub
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>);

  }

  const isColorCoded = exercise.type === 'color_coded';
  const isGame = gameTypes.includes(exercise.type);
  const categoryInfo = getCategoryPageInfo(exercise.category);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-900 relative overflow-hidden">
      <div className="relative z-10 p-6 space-y-8 pr-96"> {/* Added right padding for sidebar */}
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="flex items-center gap-4 mb-6"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}>

            <Link to={createPageUrl(categoryInfo.pageName)}>
              <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to {categoryInfo.title}
              </Button>
            </Link>
            <h1 className="text-3xl font-medium text-white">Practice Studio</h1>
          </motion.div>

          <div className="space-y-8">
            {/* Exercise Display */}
            <div id="exercise-display-card">
              <ExerciseDisplay exercise={exercise} />
            </div>

            {/* Audio element is now hidden but still necessary for playback */}
            {audioUrl &&
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={() => {
                  if (audioRef.current) setAudioProgress(audioRef.current.currentTime);
                }}
                onLoadedData={() => {
                  if (audioRef.current) {
                    audioRef.current.volume = volume;
                    setAudioDuration(audioRef.current.duration);
                  }
                }}
                className="hidden" />

            }
          </div>
        </div>
      </div>

      {/* Sticky Sidebar - THE NEW CONTROL PANEL */}
      <div className="fixed top-6 right-6 z-20 w-80">
        <Card className="bg-white/95 backdrop-blur-xl border border-slate-200 shadow-lg rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            <div className="divide-y divide-slate-300">

              {/* 1. Recording Controls Section */}
              {!isGame &&
                <div className="p-6">
                  <h3 className="flex items-center gap-2 text-md font-medium text-slate-700 mb-3">
                    <Mic className="w-4 h-4" />
                    Recording
                  </h3>
                  <AudioControls
                    isRecording={isRecording}
                    recordingTime={recordingTime}
                    audioUrl={audioUrl}
                    isPlaying={isPlaying}
                    progress={audioProgress}
                    duration={audioDuration}
                    volume={volume}
                    onStartRecording={startRecording}
                    onStopRecording={stopRecording}
                    onPlayPause={handlePlayPause}
                    onSeek={handleSeek}
                    onVolumeChange={handleVolumeChange}
                    onReset={handleResetRecording} />

                </div>
              }

              {/* 1.5 Pace Guide (only for Pace Game V2) */}
              {exercise.type === 'pace_game_v2' && (
                <div className="p-6">
                  <PaceGuideDisplay />
                </div>
              )}

              {/* Inflection guide for inflection_exercise */}
              {exercise.type === 'inflection_exercise' && (
                <div className="p-6">
                  <InflectionGuideDisplay />
                </div>
              )}

              {/* Tone guide for tone_training and tone_reading */}
              {(exercise.type === 'tone_training' || exercise.type === 'tone_reading') && (
                <div className="p-6">
                  <ToneGuideDisplay />
                </div>
              )}

              {/* 2. Color Guide Section */}
              {isColorCoded &&
                <div className="p-6">
                  <h3 className="flex items-center gap-2 text-md font-medium text-slate-700 mb-3">
                    <Paintbrush className="w-4 h-4" />
                    Color Guide
                  </h3>
                  <ColorGuideDisplay exercise={exercise} />
                </div>
              }

              {/* 3. Navigation Section */}
              <div className="p-6">
                <h3 className="flex items-center gap-2 text-md font-medium text-slate-700 mb-3">
                  <Rocket className="w-4 h-4" />
                  Keep Training
                </h3>
                <GameNavigationCard
                  exercise={exercise}
                  onNextExercise={handleNextExercise} />

              </div>

            </div>
          </CardContent>
        </Card>
      </div>
    </div>);

}
