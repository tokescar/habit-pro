import React, { useState } from 'react';
import { 
  User, 
  Settings, 
  History, 
  Database, 
  Sparkles, 
  CheckCircle2, 
  Award, 
  Flame, 
  Info,
  Sliders,
  Mail,
  UserCheck
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile, Habit } from '../types';

interface ProfileTabProps {
  userProfile: UserProfile;
  onChangeProfile: (profile: UserProfile) => void;
  onSeedDemoData: () => void;
  habitsCount: number;
}

const FOCUS_AREAS = [
  { value: "Work Productivity", label: "Work Productivity & Efficiency" },
  { value: "Mental Focus & Mindfulness", label: "Mental Focus & Mindfulness" },
  { value: "Physical Fitness & Athleticism", label: "Physical Fitness & Athleticism" },
  { value: "Creative Expression", label: "Creative Expression & Skill Building" },
  { value: "Financial Awareness", label: "Financial Awareness & Saving" },
  { value: "Social Connections", label: "Social Connections & Family Time" }
];

const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"
];

export default function ProfileTab({ 
  userProfile, 
  onChangeProfile, 
  onSeedDemoData,
  habitsCount
}: ProfileTabProps) {
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [bio, setBio] = useState(userProfile.bio);
  const [focusArea, setFocusArea] = useState(userProfile.preferences.focusArea);
  const [dailyGoal, setDailyGoal] = useState(userProfile.preferences.dailyHabitGoal);
  const [behaviorNotes, setBehaviorNotes] = useState(userProfile.behaviorNotes);
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState(0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeProfile({
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      joinedDate: userProfile.joinedDate,
      preferences: {
        focusArea,
        dailyHabitGoal: Number(dailyGoal),
        reminderTime: userProfile.preferences.reminderTime
      },
      behaviorNotes: behaviorNotes.trim()
    });
    showNotification("Profile settings saved successfully!");
  };

  return (
    <div className="space-y-8 animate-fade-in" id="profile-tab">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Edit Profile & Preferences Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-6">
          
          {/* Profile Basic Info Card */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-display">
                <User className="w-5 h-5 text-indigo-500" />
                Personal Profile Identity
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Customize your identity settings and select an elegant avatar image.
              </p>
            </div>

            {/* Avatar Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Choose Avatar</label>
              <div className="flex gap-3">
                {AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatarIdx(idx)}
                    className={`relative w-12 h-12 rounded-full overflow-hidden transition-transform cursor-pointer hover:scale-105 ${
                      selectedAvatarIdx === idx 
                        ? 'ring-2 ring-indigo-600 ring-offset-2 scale-105' 
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    {selectedAvatarIdx === idx && (
                      <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center text-white font-bold" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Short Biography</label>
              <input
                type="text"
                placeholder="Share a short mantra, motto, or goal."
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* AI Tailoring Settings Card */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-display">
                <Sliders className="w-5 h-5 text-indigo-500" />
                AI Context & Tailoring Engine
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Customize parameters used by the server-side Gemini API model to generate realistic, hyper-targeted recommendations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Focus Area Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Core Focus Area</label>
                <select
                  value={focusArea}
                  onChange={e => setFocusArea(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                >
                  {FOCUS_AREAS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Daily Habit Target */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Daily Habits Goal ({dailyGoal})</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={dailyGoal}
                  onChange={e => setDailyGoal(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-4"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1 mt-1">
                  <span>1 HABIT</span>
                  <span>5 HABITS</span>
                  <span>10 HABITS</span>
                </div>
              </div>
            </div>

            {/* Lifestyle Constraints / Behavior Notes */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Lifestyle Constraints & Behavior Notes
                </label>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
                  Feeds into AI Engine
                </span>
              </div>
              <textarea
                placeholder="Tell the coach about yourself. e.g. 'I wake up at 7 AM but mornings are very rushed. I struggle to stay focused post-lunch around 3 PM. I want to build physical strength but have zero gym equipment.'"
                value={behaviorNotes}
                onChange={e => setBehaviorNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 resize-none"
              />
              <p className="text-slate-400 text-[11px] leading-relaxed flex gap-1.5 pt-1">
                <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  The Gemini AI suggestions page will parse these notes to adapt habit times, intensities, and scheduling patterns directly around your schedule, preventing burnout.
                </span>
              </p>
            </div>

            <button
              type="submit"
              className="bg-slate-800 hover:bg-slate-900 text-white font-semibold px-6 py-2.5 rounded-xl transition-all shadow-sm text-sm cursor-pointer"
            >
              Save Profile Preferences
            </button>
          </div>

        </form>

        {/* Right Column: Dynamic Statistics Summary & Demo Tools */}
        <div className="lg:col-span-4 space-y-6">
          {/* Summary Box */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 font-display">
              <History className="w-4 h-4 text-slate-500" />
              Progress Logs Account
            </h4>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2 text-xs">
                <span className="text-slate-400 font-medium">Account Status</span>
                <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase text-[10px]">
                  Premium Pro
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-2 text-xs">
                <span className="text-slate-400 font-medium">Joined System Date</span>
                <span className="font-semibold text-slate-600">{userProfile.joinedDate}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-2 text-xs">
                <span className="text-slate-400 font-medium">Active Habits Tracked</span>
                <span className="font-semibold text-slate-800">{habitsCount} habits</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Utilities Box */}
          <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 p-6 rounded-3xl text-white shadow-md space-y-4">
            <div className="space-y-1.5">
              <h4 className="font-bold text-base flex items-center gap-2 font-display">
                <Database className="w-4 h-4 text-indigo-400" />
                Seeding & Demo Center
              </h4>
              <p className="text-indigo-200 text-xs leading-relaxed">
                Want to see the stats bento grid and consistency calendars fully active without manually logging checklists for weeks?
              </p>
            </div>

            <p className="text-indigo-300 text-[11px] leading-normal bg-indigo-900/50 p-3 rounded-xl border border-indigo-800/40">
              Clicking the button below instantly registers a history logs dataset representing realistic random completions across the last seven days for all current habits.
            </p>

            <button
              type="button"
              onClick={() => {
                onSeedDemoData();
                showNotification("Success! Seeded realistic history logs across past 7 days.");
              }}
              className="w-full bg-white hover:bg-indigo-50 text-indigo-950 font-bold py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
              Seed Demo Completion Data
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// Inline alert simulation helper helper
function showNotification(msg: string) {
  const div = document.createElement('div');
  div.className = "fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl flex items-center gap-2 border border-slate-800 text-sm font-medium animate-bounce";
  div.innerHTML = `<span class="text-emerald-400">✔</span> <span>${msg}</span>`;
  document.body.appendChild(div);
  setTimeout(() => {
    div.remove();
  }, 3500);
}
