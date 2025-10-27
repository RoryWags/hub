
import React, { useState, useEffect } from 'react';
import { Exercise } from '@/api/entities';
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const getCategoryPageInfo = (category) => {
  const map = {
    pace: { pageName: 'PracticePaceTraining', title: 'Pace Training' },
    tone: { pageName: 'PracticeToneVoice', title: 'Tone & Voice' },
    inflection: { pageName: 'PracticeInflectionPitch', title: 'Inflection & Pitch' },
    emotion: { pageName: 'PracticeEmotionalRange', title: 'Emotional Range' },
    dialogue: { pageName: 'PracticeDialogueCharacter', title: 'Dialogue & Character' },
  };
  return map[category] || { pageName: 'PracticeHub', title: 'Practice Hub' };
};

const getOrderedExerciseSequence = (category, exercises) => {
  // Define the same order as used on each training page
  const categoryExercises = exercises.filter(ex => ex.category === category);
  
  switch (category) {
    case 'pace':
      const paceOrder = [
        'Pace Assessment',
        'Rhythm & Beat Training',
        'Pace Training Game',
        'Pace Training: Rapid Fire',
        'Phrase Pacing - Thought Chunking Basics'
      ];
      return categoryExercises.sort((a, b) => {
        const indexA = paceOrder.indexOf(a.title);
        const indexB = paceOrder.indexOf(b.title);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

    case 'emotion':
      const emotionOrder = [
        'Emotion Word Focus',
        'Dynamic Tone and Text Challenge',
        'Emotional Switch Challenge - Basic'
      ];
      return categoryExercises.sort((a, b) => {
        const indexA = emotionOrder.indexOf(a.title);
        const indexB = emotionOrder.indexOf(b.title);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

    case 'inflection':
      const inflectionOrder = [
        'Inflection Word Focus',
        'Q & A Practice',
        'Inflection Roller Coaster Challenge',
        'Punctuation Master Challenge'
      ];
      return categoryExercises.sort((a, b) => {
        const indexA = inflectionOrder.indexOf(a.title);
        const indexB = inflectionOrder.indexOf(b.title);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

    case 'dialogue':
      const dialogueOrder = [
        'Character Voice Training',
        'Simplified Dialogue Practice - Business Edition',
        'Advanced Character Voice Switching - Updated',
        'Game: Character Pitch Analysis'
      ];
      return categoryExercises.sort((a, b) => {
        const indexA = dialogueOrder.indexOf(a.title);
        const indexB = dialogueOrder.indexOf(b.title);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });

    case 'tone':
      // No specific order defined yet, return as-is
      return categoryExercises;

    default:
      return categoryExercises;
  }
};

export default function GameNavigationCard({ exercise, onNextExercise }) {
  const [allExercises, setAllExercises] = useState([]);
  const [nextExercise, setNextExercise] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExercises = async () => {
      try {
        const exercises = await Exercise.list();
        setAllExercises(exercises);
      } catch (error) {
        console.error("Error loading exercises:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadExercises();
  }, []);

  useEffect(() => {
    if (allExercises.length > 0 && exercise) {
      const findNextExercise = () => {
        // Get the ordered sequence for the current category
        const orderedExercises = getOrderedExerciseSequence(exercise.category, allExercises);
        
        // Find current exercise index in the ordered sequence
        const currentIndex = orderedExercises.findIndex(ex => ex.id === exercise.id);
        
        if (currentIndex !== -1 && currentIndex < orderedExercises.length - 1) {
          // There's a next exercise in the sequence
          setNextExercise(orderedExercises[currentIndex + 1]);
        } else {
          // No next exercise in this category sequence
          setNextExercise(null);
        }
      };

      findNextExercise();
    }
  }, [allExercises, exercise]);

  const handleNextExercise = () => {
    if (nextExercise && onNextExercise) {
      onNextExercise(nextExercise);
    }
  };

  const categoryInfo = getCategoryPageInfo(exercise.category);

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
          Continue with the next exercise or return to the category hub.
      </p>
      {nextExercise ? (
        <Button
          onClick={handleNextExercise}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium whitespace-normal text-left leading-snug"
          disabled={isLoading}
        >
          <ArrowRight className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>Next Exercise</span>
        </Button>
      ) : (
        <div className="text-center py-2">
          <p className="text-sm text-slate-600 mb-3">
            🎉 You've completed this category sequence!
          </p>
        </div>
      )}
      
      <Link to={createPageUrl(categoryInfo.pageName)}>
        <Button variant="outline" className="w-full border-teal-200 hover:bg-teal-50">
          <ArrowLeft className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>Back to {categoryInfo.title}</span>
        </Button>
      </Link>
    </div>
  );
}
