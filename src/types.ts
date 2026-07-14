export type HabitCategory = 'health' | 'fitness' | 'mind' | 'productivity' | 'finance' | 'creative' | 'other';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  frequency: 'daily' | 'weekly' | 'custom';
  scheduledDays: string[]; // ['Monday', 'Tuesday', ...]
  timeOfDay: TimeOfDay;
  createdAt: string;
  streak: number;
  bestStreak: number;
  logs: { [dateStr: string]: boolean }; // e.g., { '2026-07-14': true }
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'low' | 'medium' | 'high';
}

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  joinedDate: string;
  preferences: {
    focusArea: string;
    dailyHabitGoal: number;
    reminderTime: string;
  };
  behaviorNotes: string;
}

export interface AISuggestion {
  name: string;
  description: string;
  category: HabitCategory;
  frequency: 'daily' | 'weekly' | 'custom';
  scheduledDays: string[];
  timeOfDay: TimeOfDay;
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'low' | 'medium' | 'high';
  reason: string; // The "why this is suggested for you" part
}
