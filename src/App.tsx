import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  User, 
  Flame, 
  Sparkles, 
  CheckCircle2,
  TrendingUp,
  Brain
} from 'lucide-react';
import { Habit, UserProfile } from './types';
import DashboardTab from './components/DashboardTab';
import HabitManagerTab from './components/HabitManagerTab';
import ProfileTab from './components/ProfileTab';

// Helper to format date as YYYY-MM-DD
const formatDateStr = (date: Date): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// Initial default habits to make the app beautiful on first load
const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    name: 'Mindful Morning Breath',
    description: 'Sit straight and take 10 conscious slow breaths before checking emails.',
    category: 'mind',
    frequency: 'daily',
    scheduledDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    timeOfDay: 'morning',
    createdAt: formatDateStr(new Date()),
    streak: 3,
    bestStreak: 5,
    logs: {}, // Will populate logs
    difficulty: 'easy',
    priority: 'high'
  },
  {
    id: 'habit-2',
    name: 'Post-Work Cardio Flush',
    description: 'A brisk 25-minute walk or light jog to disconnect from work mental strain.',
    category: 'fitness',
    frequency: 'custom',
    scheduledDays: ['Monday', 'Wednesday', 'Friday'],
    timeOfDay: 'evening',
    createdAt: formatDateStr(new Date()),
    streak: 1,
    bestStreak: 2,
    logs: {}, // Will populate logs
    difficulty: 'medium',
    priority: 'medium'
  },
  {
    id: 'habit-3',
    name: 'Deep Focus Coding Sprint',
    description: 'Block out all notifications for 60 minutes of high-concentration development.',
    category: 'productivity',
    frequency: 'daily',
    scheduledDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timeOfDay: 'afternoon',
    createdAt: formatDateStr(new Date()),
    streak: 2,
    bestStreak: 4,
    logs: {}, // Will populate logs
    difficulty: 'hard',
    priority: 'high'
  }
];

// Seed some initial logs for default habits to look alive
const populateInitialLogs = () => {
  const today = new Date();
  const logs1: Record<string, boolean> = {};
  const logs2: Record<string, boolean> = {};
  const logs3: Record<string, boolean> = {};

  // For mindful morning breath (Streak of 3 - completed today, yesterday, day before)
  for (let i = 0; i < 3; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    logs1[formatDateStr(d)] = true;
  }
  // Also completed 2 more in the past separated by a gap (to show best streak = 5)
  const pastGapDate = new Date();
  pastGapDate.setDate(today.getDate() - 5);
  logs1[formatDateStr(pastGapDate)] = true;
  
  const pastGapDate2 = new Date();
  pastGapDate2.setDate(today.getDate() - 6);
  logs1[formatDateStr(pastGapDate2)] = true;

  // Post-work cardio (scheduled Mon/Wed/Fri - let's complete yesterday)
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  logs2[formatDateStr(yesterday)] = true;

  // Deep Focus Block (Streak of 2)
  for (let i = 0; i < 2; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    logs3[formatDateStr(d)] = true;
  }

  INITIAL_HABITS[0].logs = logs1;
  INITIAL_HABITS[1].logs = logs2;
  INITIAL_HABITS[2].logs = logs3;
};

populateInitialLogs();

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Carter',
  email: 'alex.carter@example.com',
  bio: 'Consistent execution beats sporadic perfection.',
  joinedDate: 'July 2026',
  preferences: {
    focusArea: 'Mental Focus & Mindfulness',
    dailyHabitGoal: 3,
    reminderTime: '08:00 AM'
  },
  behaviorNotes: 'I am highly focused in the morning, but experience a major creative crash post-lunch (around 3 PM). I prefer micro-habits that take less than 5 minutes to complete to keep cognitive friction extremely low.'
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'manager' | 'profile'>('dashboard');
  
  // Load initial habits from localStorage or defaults
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habit_pro_habits');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved habits:", e);
      }
    }
    return INITIAL_HABITS;
  });

  // Load profile from localStorage or defaults
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('habit_pro_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved profile:", e);
      }
    }
    return DEFAULT_PROFILE;
  });

  // Save to localStorage when states update
  useEffect(() => {
    localStorage.setItem('habit_pro_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('habit_pro_profile', JSON.stringify(profile));
  }, [profile]);

  // Recalculates current and best streaks for a single habit
  const recalculateStreaksForHabit = (logs: Record<string, boolean>): { streak: number; bestStreak: number } => {
    let currentStreak = 0;
    const today = new Date();
    const todayStr = formatDateStr(today);
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = formatDateStr(yesterday);

    let checkDate = today;
    // If today is not completed but yesterday was, start counting back from yesterday to preserve streak
    if (!logs[todayStr] && logs[yesterdayStr]) {
      checkDate = yesterday;
    } else if (!logs[todayStr] && !logs[yesterdayStr]) {
      // Both today and yesterday are blank, streak is 0
      return { streak: 0, bestStreak: 0 };
    }

    const temp = new Date(checkDate.getTime());
    while (true) {
      const checkStr = formatDateStr(temp);
      if (logs[checkStr]) {
        currentStreak++;
        temp.setDate(temp.getDate() - 1);
      } else {
        break;
      }
    }

    // Now calculate best streak ever
    let maxStreak = 0;
    let tempStreak = 0;
    
    // Sort all logged dates chronologically
    const loggedDates = Object.keys(logs)
      .filter(d => logs[d])
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    if (loggedDates.length > 0) {
      maxStreak = 1;
      tempStreak = 1;
      for (let i = 1; i < loggedDates.length; i++) {
        const prev = new Date(loggedDates[i - 1]);
        const curr = new Date(loggedDates[i]);
        const diffTime = Math.abs(curr.getTime() - prev.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
          if (tempStreak > maxStreak) {
            maxStreak = tempStreak;
          }
        } else if (diffDays > 1) {
          tempStreak = 1;
        }
      }
    }

    return {
      streak: currentStreak,
      bestStreak: Math.max(currentStreak, maxStreak)
    };
  };

  // Toggle habit logged status
  const handleToggleHabit = (id: string, dateStr: string) => {
    setHabits(prevHabits => {
      return prevHabits.map(habit => {
        if (habit.id === id) {
          const updatedLogs = { ...habit.logs };
          if (updatedLogs[dateStr]) {
            delete updatedLogs[dateStr];
          } else {
            updatedLogs[dateStr] = true;
          }

          const { streak, bestStreak } = recalculateStreaksForHabit(updatedLogs);

          return {
            ...habit,
            logs: updatedLogs,
            streak,
            bestStreak: Math.max(habit.bestStreak, bestStreak)
          };
        }
        return habit;
      });
    });
  };

  // Create habit
  const handleAddHabit = (newHabitDetails: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak' | 'logs'>) => {
    const newHabit: Habit = {
      ...newHabitDetails,
      id: `habit-${Date.now()}`,
      createdAt: formatDateStr(new Date()),
      streak: 0,
      bestStreak: 0,
      logs: {}
    };
    setHabits(prev => [newHabit, ...prev]);
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    if (confirm("Are you sure you want to delete this habit permanently?")) {
      setHabits(prev => prev.filter(h => h.id !== id));
    }
  };

  // Seed historical logs across past 7 days to showcase dynamic bento-grid
  const handleSeedDemoData = () => {
    const today = new Date();
    setHabits(prevHabits => {
      return prevHabits.map(habit => {
        const seededLogs: Record<string, boolean> = {};
        
        // Populate randomly for past 7 days with ~75% completion chance
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(today.getDate() - i);
          
          // Check if habit is scheduled on this day of week
          const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
          const isScheduled = habit.frequency === 'daily' || habit.scheduledDays.includes(dayName);

          if (isScheduled && Math.random() > 0.25) {
            seededLogs[formatDateStr(d)] = true;
          }
        }

        const { streak, bestStreak } = recalculateStreaksForHabit(seededLogs);

        return {
          ...habit,
          logs: seededLogs,
          streak,
          bestStreak: Math.max(habit.bestStreak, bestStreak)
        };
      });
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans antialiased text-slate-900">
      
      {/* Mobile Top Navigation */}
      <header className="flex md:hidden items-center justify-between bg-slate-900 text-white px-5 py-4 sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-base text-white">H</div>
          <span className="font-bold tracking-tight text-base">Habit Pro</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveTab('profile')}
            className="w-8 h-8 rounded-full overflow-hidden border border-slate-700 cursor-pointer"
          >
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" 
              alt="Profile Avatar" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        </div>
      </header>

      {/* Sidebar Navigation - Professional Polish Layout */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col shrink-0 h-screen sticky top-0 border-r border-slate-800">
        <div className="p-8 flex flex-col flex-1">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center font-bold text-xl text-white font-display">H</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight font-display">Habit Pro</h1>
              <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider -mt-0.5">AI Engine Active</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2 flex-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('manager')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                activeTab === 'manager'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Create & AI Suggest</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile Settings</span>
            </button>
          </nav>

          {/* Profile Section integrated into Bottom of Sidebar */}
          <div className="mt-auto pt-6 border-t border-slate-850">
            <button 
              onClick={() => setActiveTab('profile')}
              className="w-full flex items-center gap-3.5 bg-slate-800 hover:bg-slate-750 p-3 rounded-xl transition-all cursor-pointer text-left border border-slate-750/50"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-slate-700">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" 
                  alt="Profile Avatar" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate text-white leading-tight">{profile.name}</p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">Habit Master</p>
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 p-6 md:p-8 lg:p-10 max-w-6xl w-full mx-auto space-y-8">
          
          {/* Render Tab Views with professional layouts */}
          {activeTab === 'dashboard' && (
            <DashboardTab 
              habits={habits}
              onToggleHabit={handleToggleHabit}
              onDeleteHabit={handleDeleteHabit}
              profileName={profile.name}
              dailyGoal={profile.preferences.dailyHabitGoal}
            />
          )}

          {activeTab === 'manager' && (
            <HabitManagerTab 
              onAddHabit={handleAddHabit}
              habits={habits}
              userProfile={profile}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab 
              userProfile={profile}
              onChangeProfile={setProfile}
              onSeedDemoData={handleSeedDemoData}
              habitsCount={habits.length}
            />
          )}

        </div>

        {/* Humble Footer */}
        <footer className="mt-auto bg-white border-t border-slate-150 py-5 text-center text-[11px] text-slate-400 px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© 2026 Habit Pro. Cultivating consistent continuous improvements.</p>
            <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px] bg-slate-100 px-2.5 py-1 rounded">Atomic Action &gt; Intention</p>
          </div>
        </footer>
      </main>

      {/* Mobile Tab bar bottom fallback */}
      <div className="md:hidden sticky bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 grid grid-cols-3 p-1 shadow-lg">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Dashboard</span>
        </button>
        <button
          onClick={() => setActiveTab('manager')}
          className={`flex flex-col items-center gap-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'manager' ? 'text-indigo-600' : 'text-slate-400'
          }`}
        >
          <PlusCircle className="w-5 h-5" />
          <span>AI Architect</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'profile' ? 'text-indigo-600' : 'text-slate-400'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </button>
      </div>

    </div>
  );
}
