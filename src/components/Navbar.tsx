import React from 'react';
import { BarChart2, BookOpen, Bot, LayoutDashboard, Moon, Settings, Sun, User, Users } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { AuthUser } from '../lib/auth';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  examInProgress: boolean;
  isDark: boolean;
  toggleDark: () => void;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  examInProgress,
  isDark,
  toggleDark,
  currentUser,
  onOpenAuth,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
    { id: 'exams', label: 'Denemeler', icon: BookOpen },
    { id: 'community', label: 'Topluluk', icon: Users },
    { id: 'results', label: 'Sonuçlar', icon: BarChart2 },
    { id: 'ai-coach', label: 'AI Koç', icon: Bot },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/88 dark:bg-[#0a0e16]/88 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Brand Zone */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="8" className="fill-slate-900 dark:fill-slate-100" />
              <path
                d="M8.5 8L14 15.2L19.5 8M14 15.2V20.5"
                className="stroke-white dark:stroke-slate-900"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-[19px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
              YKS Master
            </span>
          </button>

          {/* Center Nav Links */}
          {!examInProgress && (
            <nav className="hidden md:flex items-center gap-7" aria-label="Ana menü">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-slate-950 dark:text-white font-semibold'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-[20px] h-[2px] bg-blue-700 dark:bg-blue-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleDark}
              aria-label="Tema değiştir"
              title={isDark ? 'Açık tema' : 'Koyu tema'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 transition-colors"
            >
              {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            </button>
            <div className="hidden sm:block">
              <PWAInstallButton />
            </div>
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 max-w-[148px]"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentUser ? currentUser.fullName : 'Giriş / Kayıt'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Navigation Bar */}
      {!examInProgress && (
        <div className="md:hidden flex items-center justify-around border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0a0e16] px-1 py-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
