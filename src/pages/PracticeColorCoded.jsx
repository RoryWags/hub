
import React, { useEffect, useState } from 'react';
import { Exercise } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Paintbrush, ArrowLeft, BadgeCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { cachedList } from "@/components/utils/entityCache";

const ExerciseCard = ({ exercise }) => (
  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
    <Card className="h-full hover:shadow-lg transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{exercise.title}</CardTitle>
            <div className="mt-2 text-xs text-slate-500 flex gap-2 items-center">
              <span className="inline-flex items-center gap-1">
                <BadgeCheck className="w-3 h-3 text-cyan-600" />
                {exercise.difficulty}
              </span>
              <span className="text-slate-400">•</span>
              <span className="capitalize">{exercise.category}</span>
            </div>
          </div>
          <div className="text-2xl">🎨</div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed min-h-[4rem]">
          {exercise.instructions}
        </p>
        <div className="pt-2">
          <Link to={createPageUrl(`Studio?exercise=${exercise.id}`)}>
            <Button className="w-full bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700">
              Start Training
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

export default function PracticeColorCoded() {
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExercises = async () => {
      setIsLoading(true);
      const all = await cachedList(Exercise, "Exercise:list:all");

      // Curated list: allow dashboard toggle via show_in_color_coded, plus legacy pinned titles
      const curatedTitles = [
        'Color-Coded Climate Science'
      ];

      const curated = all.filter(ex => ex.show_in_color_coded === true || curatedTitles.includes(ex.title));

      // Optional: keep “Color-Coded Climate Science” at the top
      const desiredFirstTitle = 'Color-Coded Climate Science';
      const sorted = [...curated].sort((a, b) => {
        if (a.title === desiredFirstTitle) return -1;
        if (b.title === desiredFirstTitle) return 1;
        return 0;
      });

      setExercises(sorted);
      setIsLoading(false);
    };
    loadExercises();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50 p-6">
      <div className="max-w-7xl mx-auto">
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
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 flex items-center justify-center">
              <Paintbrush className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-medium bg-gradient-to-r from-cyan-700 to-teal-700 bg-clip-text text-transparent mb-4">
              Color-Coded Practice
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Train with highlighted speed cues for clarity and flow. All color-coded scripts in one place.
            </p>
          </div>
        </motion.div>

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
        ) : exercises.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Paintbrush className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-xl font-medium">No curated color-coded exercises found.</h3>
            <p>We’ll add more hand-picked scripts here soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercises.map(exercise => (
              <ExerciseCard key={exercise.id} exercise={exercise} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
