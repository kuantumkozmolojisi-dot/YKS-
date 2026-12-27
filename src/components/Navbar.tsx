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
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3-zone Top Bar Contract */}
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          >
            YKS Master
          </button>

          {/* Zone 2: Concise single-line nav links */}
          {!examInProgress && (
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-[19px] h-0.5 bg-blue-600 dark:bg-blue-400" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Theme, PWA Install & Account */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleDark}
              aria-label="Tema değiştir"
              title={isDark ? 'Açık tema' : 'Koyu tema'}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="hidden sm:block">
              <PWAInstallButton />
            </div>
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 max-w-[140px]"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentUser ? currentUser.fullName : 'Giriş / Kayıt'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Bottom Bar */}
      {!examInProgress && (
        <div className="md:hidden flex items-center justify-around border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-1 py-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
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
