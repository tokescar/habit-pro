import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Flame, 
  TrendingUp, 
  Calendar, 
  Target, 
  Sparkles, 
  Trash2, 
  Clock, 
  Activity, 
  Brain, 
  Heart, 
  DollarSign, 
  Palette, 
  FileText,
  User,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Habit, HabitCategory } from '../types';

interface DashboardTabProps {
  habits: Habit[];
  onToggleHabit: (id: string, dateStr: string) => void;
  onDeleteHabit: (id: string) => void;
  profileName: string;
  dailyGoal: number;
}

const CATEGORY_STYLES: Record<HabitCategory, { bg: string; text: string; border: string; iconBg: string; icon: any }> = {
  health: { bg: 'bg-emerald-50 text-emerald-700', text: 'text-emerald-700', border: 'border-emerald-100', iconBg: 'bg-emerald-100', icon: Heart },
  fitness: { bg: 'bg-orange-50 text-orange-700', text: 'text-orange-700', border: 'border-orange-100', iconBg: 'bg-orange-100', icon: Activity },
  mind: { bg: 'bg-purple-50 text-purple-700', text: 'text-purple-700', border: 'border-purple-100', iconBg: 'bg-purple-100', icon: Brain },
  productivity: { bg: 'bg-blue-50 text-blue-700', text: 'text-blue-700', border: 'border-blue-100', iconBg: 'bg-blue-100', icon: Target },
  finance: { bg: 'bg-amber-50 text-amber-700', text: 'text-amber-700', border: 'border-amber-100', iconBg: 'bg-amber-100', icon: DollarSign },
  creative: { bg: 'bg-pink-50 text-pink-700', text: 'text-pink-700', border: 'border-pink-100', iconBg: 'bg-pink-100', icon: Palette },
  other: { bg: 'bg-slate-50 text-slate-700', text: 'text-slate-700', border: 'border-slate-100', iconBg: 'bg-slate-100', icon: FileText },
};

// Helper to generate the last 7 dates
const getPast7Days = () => {
  const dates = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    dates.push(d);
  }
  return dates;
};

// Helper to format date as YYYY-MM-DD
const formatDateStr = (date: Date): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export default function DashboardTab({ 
  habits, 
  onToggleHabit, 
  onDeleteHabit,
  profileName,
  dailyGoal
}: DashboardTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | 'all'>('all');
  const past7Days = getPast7Days();
  const [activeDate, setActiveDate] = useState<Date>(new Date());
  const activeDateStr = formatDateStr(activeDate);

  // Filter habits scheduled for the active day of week (e.g. "Monday", "Tuesday")
  const weekdayName = activeDate.toLocaleDateString('en-US', { weekday: 'long' });
  
  const habitsScheduledForActiveDay = habits.filter(habit => {
    if (habit.frequency === 'daily') return true;
    if (habit.frequency === 'weekly' || habit.frequency === 'custom') {
      return habit.scheduledDays.includes(weekdayName);
    }
    return true;
  });

  const filteredHabits = habitsScheduledForActiveDay.filter(habit => {
    if (selectedCategory === 'all') return true;
    return habit.category === selectedCategory;
  });

  // Calculate dynamic stats
  const totalHabitsCount = habits.length;
  
  // Completed today
  const todayStr = formatDateStr(new Date());
  const completedTodayCount = habits.filter(h => h.logs[todayStr]).length;

  // Streak calculations (Global day streak - consecutive days with at least 1 habit completed)
  const calculateGlobalStreak = () => {
    let currentStreak = 0;
    const tempDate = new Date();
    
    while (true) {
      const checkStr = formatDateStr(tempDate);
      const habitsCompletedOnDay = habits.filter(h => h.logs[checkStr]);
      if (habitsCompletedOnDay.length > 0) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      } else {
        // If checking today and nothing is completed yet, allow checking yesterday to keep the streak alive
        if (checkStr === todayStr && currentStreak === 0) {
          tempDate.setDate(tempDate.getDate() - 1);
          continue;
        }
        break;
      }
    }
    return currentStreak;
  };

  const globalStreak = calculateGlobalStreak();

  // Get overall compliance rate
  const calculateCompliance = () => {
    if (habits.length === 0) return 0;
    let totalScheduledPoints = 0;
    let completedPoints = 0;

    // Check last 7 days
    past7Days.forEach(day => {
      const dayStr = formatDateStr(day);
      const dayOfWeek = day.toLocaleDateString('en-US', { weekday: 'long' });

      habits.forEach(habit => {
        const isScheduled = habit.frequency === 'daily' || habit.scheduledDays.includes(dayOfWeek);
        if (isScheduled) {
          totalScheduledPoints++;
          if (habit.logs[dayStr]) {
            completedPoints++;
          }
        }
      });
    });

    return totalScheduledPoints === 0 ? 0 : Math.round((completedPoints / totalScheduledPoints) * 100);
  };

  const complianceRate = calculateCompliance();

  return (
    <div className="space-y-8" id="dashboard-tab">
      {/* Welcome header with summary stats - Professional Polish Design */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
            Hello, {profileName || "Habit Builder"}!
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            {completedTodayCount >= dailyGoal 
              ? "🎉 Perfect execution! You have crushed all target habits for today."
              : `You have ${Math.max(0, dailyGoal - completedTodayCount)} habits left to complete today.`
            }
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white px-5 py-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col w-32 items-center justify-center shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Streak</span>
            <span className="text-2xl font-black text-indigo-600 font-display">{globalStreak} Days</span>
          </div>
          <div className="bg-white px-5 py-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col w-32 items-center justify-center shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Focus Score</span>
            <span className="text-2xl font-black text-emerald-500 font-display">{complianceRate}%</span>
          </div>
        </div>
      </header>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Total Habits Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Trackers</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5 font-display">{totalHabitsCount}</p>
          </div>
        </div>

        {/* Completed Today Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Today</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5 font-display">{completedTodayCount} / {dailyGoal}</p>
          </div>
        </div>

        {/* Global Streak Card with AI summary */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Streak</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5 font-display">{globalStreak} {globalStreak === 1 ? 'Day' : 'Days'}</p>
          </div>
        </div>
      </div>

      {/* 2-Column Grid Layout - Professional Polish Design */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 items-start">
        {/* Left Column: Habits Scheduled & Filter Categories */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-bold text-slate-900 text-lg font-display">Today's Schedule</h3>
                <p className="text-xs text-slate-400 mt-0.5">Scheduled for {weekdayName}</p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex gap-1 overflow-x-auto pb-1 max-w-full sm:max-w-[60%] no-scrollbar">
                {(['all', 'health', 'fitness', 'mind', 'productivity', 'finance', 'creative'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat 
                        ? 'bg-slate-950 text-white shadow-sm' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Habit Cards checklist */}
            {filteredHabits.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-10 text-center">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-medium text-sm">No habits scheduled for this day or matching this filter.</p>
                <p className="text-slate-400 text-xs mt-1">Select other days in the calendar strip or create a new habit.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {filteredHabits.map((habit) => {
                    const isCompleted = !!habit.logs[activeDateStr];
                    const catInfo = CATEGORY_STYLES[habit.category] || CATEGORY_STYLES.other;
                    
                    // Calculate individual habit current streak
                    const getIndividualHabitStreak = (h: Habit) => {
                      let strk = 0;
                      const temp = new Date();
                      while (true) {
                        const check = formatDateStr(temp);
                        // Is habit scheduled on this day?
                        const tempDow = temp.toLocaleDateString('en-US', { weekday: 'long' });
                        const isSched = h.frequency === 'daily' || h.scheduledDays.includes(tempDow);
                        
                        if (h.logs[check]) {
                          strk++;
                          temp.setDate(temp.getDate() - 1);
                        } else if (!isSched) {
                          // If it's not scheduled, bypass this day without breaking the streak
                          temp.setDate(temp.getDate() - 1);
                          continue;
                        } else {
                          // If checking today and not checked yet, keep counting back
                          if (check === todayStr && strk === 0) {
                            temp.setDate(temp.getDate() - 1);
                            continue;
                          }
                          break;
                        }
                      }
                      return strk;
                    };

                    const currentHabitStreak = getIndividualHabitStreak(habit);

                    return (
                      <motion.div
                        key={habit.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-4 ${
                          isCompleted 
                            ? 'bg-emerald-50/50 border-emerald-100 hover:bg-emerald-50' 
                            : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          {/* Interactive Toggle Button */}
                          <button
                            onClick={() => onToggleHabit(habit.id, activeDateStr)}
                            className="focus:outline-none transition-transform hover:scale-110 active:scale-95 cursor-pointer shrink-0"
                          >
                            {isCompleted ? (
                              <div className="w-6 h-6 rounded-full border-2 border-emerald-500 flex items-center justify-center bg-emerald-500 text-white text-[10px]">✓</div>
                            ) : (
                              <div className="w-6 h-6 rounded-full border-2 border-slate-300 hover:border-indigo-500"></div>
                            )}
                          </button>

                          {/* Habit Info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className={`font-bold text-slate-800 text-sm leading-snug truncate ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                                {habit.name}
                              </h4>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${catInfo.bg} shrink-0`}>
                                {habit.category}
                              </span>
                            </div>
                            <p className={`text-slate-500 text-xs mt-0.5 truncate ${isCompleted ? 'text-slate-400' : ''}`}>
                              {habit.description}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                              <span className="capitalize">{habit.timeOfDay}</span> • <span>Difficulty: {habit.difficulty}</span>
                            </p>
                          </div>
                        </div>

                        {/* Right Section containing streak & actions */}
                        <div className="flex items-center gap-3">
                          <span className="hidden sm:inline-block px-2.5 py-1 bg-slate-50 text-slate-600 rounded-full text-[10px] font-bold border border-slate-100">
                            🔥 {currentHabitStreak}d streak
                          </span>
                          <button
                            onClick={() => onDeleteHabit(habit.id)}
                            className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete habit"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Adherence Heatmap - Brutalist Mini-Graph */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-bold text-lg text-slate-800 mb-4 font-display">Consistency Map</h3>
            <div className="grid grid-cols-7 gap-3 mb-4">
              {past7Days.map((day, idx) => {
                const dayStr = formatDateStr(day);
                const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
                
                // Calculate total completed habits on this day
                const schedOnDay = habits.filter(h => h.frequency === 'daily' || h.scheduledDays.includes(day.toLocaleDateString('en-US', { weekday: 'long' })));
                const complOnDay = schedOnDay.filter(h => h.logs[dayStr]).length;
                
                let barColor = "bg-slate-100";
                if (schedOnDay.length > 0) {
                  const percent = complOnDay / schedOnDay.length;
                  if (percent === 1) barColor = "bg-indigo-600";
                  else if (percent >= 0.5) barColor = "bg-indigo-400";
                  else if (percent > 0) barColor = "bg-indigo-200";
                }

                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div className={`h-16 w-full rounded-lg ${barColor} flex items-end justify-center pb-2 transition-all`}>
                      {schedOnDay.length > 0 && complOnDay > 0 && (
                        <span className="text-[9px] font-black text-white">{complOnDay}/{schedOnDay.length}</span>
                      )}
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 mt-2">{dayName}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: Calendar Selector & AI Integration Section */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Tracker Day selector strip */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider font-display">Calendar Tracker</h3>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {past7Days.map((date, idx) => {
                const isSelected = formatDateStr(date) === activeDateStr;
                const dateLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
                const dayNum = date.getDate();

                return (
                  <button
                    key={idx}
                    onClick={() => setActiveDate(date)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-2xl transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <span className={`text-[9px] uppercase font-bold ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {dateLabel}
                    </span>
                    <span className="text-sm font-extrabold mt-0.5">
                      {dayNum}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Integration Section - Matches Indigo card from design */}
          <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">✨</span>
                <h3 className="font-bold font-display text-lg">AI Assistant</h3>
              </div>
              <p className="text-indigo-100 text-sm mb-6">Based on your focus habits, I've prepared some suggestions for today:</p>
              
              <div className="space-y-3 mb-6">
                <div className="bg-indigo-500/50 p-4 rounded-2xl border border-indigo-400/30">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 mb-1">New Routine</p>
                  <p className="text-sm font-semibold italic">"15-min Evening Wind-down"</p>
                  <p className="text-xs text-indigo-100 mt-1">Best started at 8:45 PM tonight.</p>
                </div>
                <div className="bg-indigo-500/50 p-4 rounded-2xl border border-indigo-400/30">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 mb-1">Optimized Task</p>
                  <p className="text-sm font-semibold italic">"Hydration Boost"</p>
                  <p className="text-xs text-indigo-100 mt-1">You often skip water before lunch.</p>
                </div>
              </div>
            </div>
            
            <button className="w-full py-3.5 bg-white text-indigo-600 rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-indigo-50 transition-all cursor-pointer">
              Adopt All Suggestions
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
