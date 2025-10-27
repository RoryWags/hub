
import React, { useState, useEffect } from 'react';
import { Exercise } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Timer, Gamepad2, BookOpen, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { cachedList } from "@/components/utils/entityCache";

const ExerciseCard = ({ exercise, type }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <Card className="h-full hover:shadow-lg transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <CardTitle className="text-lg mb-3">{exercise.title}</CardTitle>
            <Badge variant="outline" className="text-xs">
              {exercise.difficulty}
            </Badge>
          </div>
          <div className="text-2xl ml-3">
            {type === 'game' ? '🎮' : '📖'}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed min-h-[4rem]">
          {exercise.instructions}
        </p>
        <div className="pt-2">
          <Link to={createPageUrl(`Studio?exercise=${exercise.id}`)}>
            <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
              Start Training
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

export default function PracticePaceTraining() {
  const [exercises, setExercises] = useState([]);
  const [games, setGames] = useState([]);
  const [practices, setPractices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    setIsLoading(true);
    try {
      const allExercises = await cachedList(Exercise, "Exercise:list:all");
      const paceExercisesRaw = allExercises.filter(ex => ex.category === 'pace');
      const paceExercises = paceExercisesRaw.filter(ex => !ex.only_show_in_color_coded);
      
      // Game types (interactive/challenging exercises)
      const gameTypes = ['pace_game_v2', 'pace_game', 'pace_assessment', 'visual_pacer', 'rhythm_metronome_game', 'traffic_light_reading', 'phrase_chunked'];
      const practiceTypes = ['standard', 'color_coded', 'breath_marked'];
      
      let gameExercises = paceExercises.filter(ex => gameTypes.includes(ex.type));
      let practiceExercises = paceExercises.filter(ex => practiceTypes.includes(ex.type));

      // Manually move specific items into Reading Practice (by title), regardless of type
      // Use case-insensitive matching and support both "Text: Example Pace" and "Test: Example Pace"
      const normalize = (s) => (s || '').toString().trim().toLowerCase();
      const moveToPracticeTitles = [
        'test: selective speed control',
        'text: example pace',
        'test: example pace' // Include both spellings for robustness
      ];
      const moveSet = new Set(moveToPracticeTitles);
      const movedItems = paceExercises.filter(ex => moveSet.has(normalize(ex.title)));
      // Remove from games
      gameExercises = gameExercises.filter(ex => !moveSet.has(normalize(ex.title)));
      // Add to practices if not already there
      movedItems.forEach(item => {
        if (!practiceExercises.some(p => p.id === item.id)) {
          practiceExercises.push(item);
        }
      });

      // Apply display_group overrides (dashboard-controlled). This wins over rules above.
      const ensureIn = (arr, item) => { if (!arr.some(a => a.id === item.id)) arr.push(item); };
      const removeFrom = (arr, item) => arr.filter(a => a.id !== item.id);
      paceExercises.forEach(ex => {
        if (ex.display_group === 'game') {
          gameExercises = removeFrom(gameExercises, ex);
          practiceExercises = removeFrom(practiceExercises, ex);
          ensureIn(gameExercises, ex);
        } else if (ex.display_group === 'practice') {
          gameExercises = removeFrom(gameExercises, ex);
          practiceExercises = removeFrom(practiceExercises, ex);
          ensureIn(practiceExercises, ex);
        }
      });
       
      // EXCLUDE this specific exercise so it's shown only in the new page
      const practiceExercisesFiltered = practiceExercises.filter(ex => ex.title !== 'Color-Coded Climate Science');

      // Sort the games using their titles to ensure the correct order
      const desiredGameOrder = [
        'Pace Assessment',       // 1. Pace Assessment
        'Rhythm & Beat Training', // 2. Rhythm & Beat Training
        'Pace Training Game',             // 3. Pace Training Game (color-coded paragraphs)
        'Pace Training: Rapid Fire',           // 4. Pace Training: Rapid Fire (rapid sentences)
        'Phrase Pacing - Thought Chunking Basics' // 5. Phrase Pacing - Thought Chunking Basics
      ];

      gameExercises.sort((a, b) => {
        const indexA = desiredGameOrder.indexOf(a.title);
        const indexB = desiredGameOrder.indexOf(b.title);
        
        // If a title isn't in our list, push it to the end
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;

        return indexA - indexB;
      });

      setExercises(paceExercises);
      setGames(gameExercises);
      setPractices(practiceExercisesFiltered);
    } catch (error) {
      console.error("Error loading pace exercises:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-4 mb-6">
            <Link to={createPageUrl('PracticeHub')}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Hub
              </Button>
            </Link>
          </div>
          
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
              <Timer className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-medium bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent mb-4">
              Pace Training
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Master speed control and timing. Learn to read at the perfect pace for different contexts.
            </p>
          </div>
        </motion.div>

        {/* Games Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Gamepad2 className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-medium text-slate-800">Interactive Games</h2>
            <Badge className="bg-green-100 text-green-700">Fun & Engaging</Badge>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-slate-200 rounded mb-2"></div>
                    <div className="h-8 bg-slate-200 rounded mt-6"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map(exercise => (
                <ExerciseCard key={exercise.id} exercise={exercise} type="game" />
              ))}
            </div>
          )}
        </motion.div>

        {/* Practice Readings Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            <h2 className="text-2xl font-medium text-slate-800">Reading Practice</h2>
            <Badge className="bg-emerald-100 text-emerald-700">Traditional Training</Badge>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-slate-200 rounded mb-2"></div>
                    <div className="h-8 bg-slate-200 rounded mt-6"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {practices.map(exercise => (
                <ExerciseCard key={exercise.id} exercise={exercise} type="practice" />
              ))}
            </div>
          )}
        </motion.div>

        {exercises.length === 0 && !isLoading && (
          <div className="text-center py-12 text-slate-500">
            <Timer className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-xl font-medium">No pace exercises found.</h3>
            <p>Check back later for new training content.</p>
          </div>
        )}
      </div>
    </div>
  );
}
