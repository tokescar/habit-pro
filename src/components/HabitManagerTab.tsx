import React, { useState } from 'react';
import { 
  Plus, 
  Sparkles, 
  Calendar, 
  Clock, 
  BarChart3, 
  ShieldAlert, 
  Loader2, 
  Check, 
  Flame, 
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Habit, HabitCategory, TimeOfDay, AISuggestion, UserProfile } from '../types';

interface HabitManagerTabProps {
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak' | 'logs'>) => void;
  habits: Habit[];
  userProfile: UserProfile;
}

const CATEGORY_COLORS: Record<HabitCategory, string> = {
  health: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  fitness: 'bg-orange-50 text-orange-700 border-orange-100',
  mind: 'bg-purple-50 text-purple-700 border-purple-100',
  productivity: 'bg-blue-50 text-blue-700 border-blue-100',
  finance: 'bg-amber-50 text-amber-700 border-amber-100',
  creative: 'bg-pink-50 text-pink-700 border-pink-100',
  other: 'bg-slate-50 text-slate-700 border-slate-100',
};

const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function HabitManagerTab({ onAddHabit, habits, userProfile }: HabitManagerTabProps) {
  // Manual creation state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('productivity');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'custom'>('daily');
  const [selectedDays, setSelectedDays] = useState<string[]>(DAYS_OF_WEEK);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('anytime');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generationStep, setGenerationStep] = useState(0);

  // Success messages
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFrequencyChange = (freq: 'daily' | 'weekly' | 'custom') => {
    setFrequency(freq);
    if (freq === 'daily') {
      setSelectedDays(DAYS_OF_WEEK);
    } else if (freq === 'weekly') {
      setSelectedDays(['Monday']);
    } else {
      setSelectedDays(['Monday', 'Wednesday', 'Friday']);
    }
  };

  const handleDayToggle = (day: string) => {
    if (frequency === 'daily') return;
    if (selectedDays.includes(day)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== day));
      }
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const showNotification = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 4000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddHabit({
      name: name.trim(),
      description: description.trim() || 'No description provided.',
      category,
      frequency,
      scheduledDays: selectedDays,
      timeOfDay,
      difficulty,
      priority,
    });

    // Reset Form
    setName('');
    setDescription('');
    setCategory('productivity');
    setFrequency('daily');
    setSelectedDays(DAYS_OF_WEEK);
    setTimeOfDay('anytime');
    setDifficulty('medium');
    setPriority('medium');

    showNotification("✨ Habit successfully created!");
  };

  const generateAISuggestions = async () => {
    setIsGenerating(true);
    setAiError(null);
    setGenerationStep(0);

    // Dynamic loading indicator cycle
    const steps = [
      "Analyzing user behavior & focal areas...",
      "Excluding duplicate current habits...",
      "Mapping routine schedules & cognitive friction...",
      "Formulating bespoke micro-habits via James Clear rules..."
    ];

    const interval = setInterval(() => {
      setGenerationStep(prev => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 1200);

    try {
      const response = await fetch('/api/suggest-habits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          existingHabits: habits,
          profile: userProfile,
        }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate suggestions.");
      }

      setAiSuggestions(data.suggestions || []);
    } catch (err: any) {
      clearInterval(interval);
      console.error("AI Generation Error:", err);
      setAiError(err.message || "An unexpected error occurred during suggestion generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAdoptAISuggestion = (suggestion: AISuggestion, index: number) => {
    onAddHabit({
      name: suggestion.name,
      description: suggestion.description,
      category: suggestion.category,
      frequency: suggestion.frequency,
      scheduledDays: suggestion.scheduledDays,
      timeOfDay: suggestion.timeOfDay,
      difficulty: suggestion.difficulty,
      priority: suggestion.priority,
    });

    // Remove adopted item from local list
    setAiSuggestions(prev => prev.filter((_, idx) => idx !== index));
    showNotification(`🍀 Adopted "${suggestion.name}"! Added to your schedule.`);
  };

  const loadingStepsText = [
    "Analyzing user behavior & focus area...",
    "Excluding duplicate current habits...",
    "Mapping schedule gaps & friction layers...",
    "Formulating bespoke behavior habits..."
  ];

  return (
    <div className="space-y-8" id="habit-manager-tab">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl flex items-center gap-2.5 border border-slate-800 text-sm font-medium"
          >
            <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Create Custom Habit Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-display">
                <Plus className="w-5 h-5 text-indigo-500" />
                Custom Habit Architect
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Design a custom habit, configure a frequency cycle, and pin it to your board.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Habit Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Habit Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 10 Pages"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Actionable Description</label>
                <textarea
                  placeholder="What specific micro-action triggers this? e.g. Open book immediately after brewing morning coffee."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as HabitCategory)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    <option value="productivity">Productivity</option>
                    <option value="health">Health</option>
                    <option value="fitness">Fitness</option>
                    <option value="mind">Mindfulness</option>
                    <option value="finance">Finance</option>
                    <option value="creative">Creative</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Time of Day */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Time of Day</label>
                  <select
                    value={timeOfDay}
                    onChange={e => setTimeOfDay(e.target.value as TimeOfDay)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    <option value="anytime">Anytime</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>
              </div>

              {/* Frequency Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Frequency</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['daily', 'weekly', 'custom'] as const).map(freq => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => handleFrequencyChange(freq)}
                      className={`py-2 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer ${
                        frequency === freq 
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-1 ring-indigo-200' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day Picker Grid (Shown if weekly or custom) */}
              <AnimatePresence>
                {frequency !== 'daily' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Select Scheduled Days</label>
                    <div className="flex flex-wrap gap-1.5">
                      {DAYS_OF_WEEK.map(day => {
                        const isSelected = selectedDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleDayToggle(day)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
                              isSelected 
                                ? 'bg-indigo-600 text-white border-indigo-600' 
                                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {day.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Difficulty & Priority Selector */}
              <div className="grid grid-cols-2 gap-4">
                {/* Difficulty */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Difficulty</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                    {(['easy', 'medium', 'hard'] as const).map(diff => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-center transition-all cursor-pointer ${
                          difficulty === diff 
                            ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' 
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Priority</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                    {(['low', 'medium', 'high'] as const).map(prio => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setPriority(prio)}
                        className={`py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-center transition-all cursor-pointer ${
                          priority === prio 
                            ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' 
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 rounded-xl transition-all shadow-sm hover:shadow text-sm mt-2 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Add Habit to Tracker
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: AI Suggestions Engine */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between min-h-[400px]">
            <div className="space-y-6">
              {/* Title Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    AI Habit Architect
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">
                    Harness behavior science algorithms to craft bespoke habits customized to your biological clock and lifestyle constraints.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={generateAISuggestions}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold tracking-wide uppercase px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center gap-2 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Bespoke Habits
                    </>
                  )}
                </button>
              </div>

              {/* Profile Context Reminder */}
              <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-xl p-3.5 text-xs text-indigo-700 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold uppercase tracking-wider text-[10px]">Active Focus Anchor</p>
                  <p className="font-medium text-indigo-600 mt-0.5 capitalize">
                    {userProfile.preferences?.focusArea || "General Wellbeing"} ({userProfile.preferences?.dailyHabitGoal} Target)
                  </p>
                  {userProfile.behaviorNotes ? (
                    <p className="text-slate-500 mt-1 italic">
                      &ldquo;{userProfile.behaviorNotes.length > 80 ? userProfile.behaviorNotes.slice(0, 80) + "..." : userProfile.behaviorNotes}&rdquo;
                    </p>
                  ) : (
                    <p className="text-slate-400 mt-1 italic">Configure lifestyle context in the Profile tab to tailor suggestions.</p>
                  )}
                </div>
              </div>

              {/* Output State Render */}
              <div className="space-y-4">
                
                {/* 1. Idle empty state */}
                {!isGenerating && aiSuggestions.length === 0 && !aiError && (
                  <div className="text-center py-10 space-y-3 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Sparkles className="w-10 h-10 text-indigo-300 mx-auto" />
                    <div className="max-w-md mx-auto space-y-1">
                      <p className="text-slate-600 font-semibold text-sm">Your custom AI recommendations are ready to construct.</p>
                      <p className="text-slate-400 text-xs px-6">
                        Click the generator button. Gemini will ingest your focus areas and context, avoiding habits you already track, and construct three customized suggestions.
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. Loading State */}
                {isGenerating && (
                  <div className="text-center py-14 space-y-4 border border-indigo-50 bg-indigo-50/10 rounded-2xl">
                    <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
                    <div className="space-y-1 animate-pulse">
                      <p className="text-slate-700 font-bold text-sm">Consulting Habit-Pro Neural Engine...</p>
                      <p className="text-indigo-600 font-medium text-xs">
                        {loadingStepsText[generationStep]}
                      </p>
                    </div>
                  </div>
                )}

                {/* 3. Error state */}
                {aiError && (
                  <div className="p-5 border border-rose-100 bg-rose-50/50 rounded-2xl text-left space-y-3">
                    <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                      <ShieldAlert className="w-5 h-5" />
                      <span>Gemini Connection Error</span>
                    </div>
                    <p className="text-xs text-rose-600 leading-relaxed">
                      {aiError}
                    </p>
                    <div className="bg-white p-3 rounded-lg border border-rose-100/60 text-xs text-slate-500 space-y-1">
                      <p className="font-bold text-slate-700">How to resolve:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Ensure you have configured your <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-600 font-mono text-[11px]">GEMINI_API_KEY</code>.</li>
                        <li>Open the <span className="font-semibold text-slate-800">Settings &gt; Secrets</span> panel in AI Studio and make sure a valid Gemini Key is active.</li>
                        <li>Retry the generation step once resolved.</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* 4. Display suggestions list */}
                {!isGenerating && aiSuggestions.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-500" />
                      Personalized Suggestions for {userProfile.name || "you"}
                    </h4>

                    <div className="space-y-4">
                      {aiSuggestions.map((suggestion, idx) => {
                        const styleClass = CATEGORY_COLORS[suggestion.category] || CATEGORY_COLORS.other;
                        return (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3 hover:border-indigo-100 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h5 className="font-bold text-slate-800 text-sm leading-tight">
                                    {suggestion.name}
                                  </h5>
                                  <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${styleClass}`}>
                                    {suggestion.category}
                                  </span>
                                  <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {suggestion.timeOfDay}
                                  </span>
                                </div>
                                <p className="text-slate-600 text-xs font-medium">
                                  {suggestion.description}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAdoptAISuggestion(suggestion, idx)}
                                className="bg-white hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 hover:border-indigo-600 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0 shadow-sm cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                Adopt
                              </button>
                            </div>

                            {/* Scientific Coach Reason */}
                            <div className="bg-white/80 p-3 rounded-lg border border-slate-100/50 text-xs text-slate-500 flex gap-2">
                              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                              <div>
                                <span className="font-bold text-slate-700">Coach Recommendation: </span>
                                {suggestion.reason}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Coach Quote footer */}
            <div className="border-t border-slate-100 pt-4 mt-6 text-center">
              <p className="text-[11px] italic text-slate-400">
                &ldquo;Every action you take is a vote for the type of person you wish to become.&rdquo; — James Clear, Atomic Habits
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
