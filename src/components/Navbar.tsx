import React from 'react';
import {
  BarChart2,
  BookOpen,
  Bot,
  Clock,
  Landmark,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  Swords,
  User,
  Users,
} from 'lucide-react';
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
    { id: 'tarih-studio', label: 'Tarih', icon: Landmark },
    { id: 'duels', label: 'Düello', icon: Swords },
    { id: 'rooms', label: 'Kütüphane', icon: Clock },
    { id: 'community', label: 'Topluluk', icon: Users },
  ];

  const utilBtnClass = (id: string) =>
    `w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
      activeTab === id
        ? 'bg-stone-200 text-stone-950 dark:bg-[#2b3166] dark:text-[#ff8fb0]'
        : 'text-stone-600 hover:bg-stone-200/60 dark:text-slate-300 dark:hover:bg-[#1e2352]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#f5f6fb]/92 dark:bg-[#0e1130]/90 backdrop-blur-xl border-b border-stone-200/80 dark:border-[#2b3166]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-6 h-16">
          {/* Brand Zone */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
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
              <rect width="28" height="28" rx="8" className="fill-stone-900 dark:fill-[#ff5c8d]" />
              <path
                d="M8.5 8L14 15.2L19.5 8M14 15.2V20.5"
                className="stroke-white dark:stroke-[#0e1130]"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden min-[420px]:inline font-display text-[19px] font-bold tracking-tight text-stone-900 dark:text-white">
              YKS Master
            </span>
          </button>

          {/* Primary Single-Line Links */}
          {!examInProgress && (
            <nav className="hidden lg:flex items-center gap-6" aria-label="Ana menü">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-stone-950 dark:text-[#ff8fb0] font-semibold'
                        : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-[20px] h-[2px] bg-[#b8184c] dark:bg-[#ff5c8d] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Utility Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
            {!examInProgress && (
              <>
                <button
                  onClick={() => setActiveTab('results')}
                  aria-label="Sonuçlar"
                  title="Sonuçlar"
                  className={utilBtnClass('results')}
                >
                  <BarChart2 className="w-[17px] h-[17px]" />
                </button>
                <button
                  onClick={() => setActiveTab('ai-coach')}
                  aria-label="AI Koç"
                  title="AI Koç"
                  className={utilBtnClass('ai-coach')}
                >
                  <Bot className="w-[17px] h-[17px]" />
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  aria-label="Ayarlar"
                  title="Ayarlar"
                  className={utilBtnClass('settings')}
                >
                  <Settings className="w-[17px] h-[17px]" />
                </button>
              </>
            )}
            <button
              onClick={toggleDark}
              aria-label="Tema değiştir"
              title={isDark ? 'Açık tema' : 'Koyu tema'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-200/60 dark:text-slate-300 dark:hover:bg-[#1e2352] transition-colors"
            >
              {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            </button>
            <div className="hidden xl:block">
              <PWAInstallButton />
            </div>
            <button
              onClick={onOpenAuth}
              aria-label="Hesap"
              className="ml-1 inline-flex items-center gap-2 rounded-lg bg-stone-900 dark:bg-[#ff5c8d] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#0e1130] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 max-w-[144px]"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate hidden sm:inline">{currentUser ? currentUser.fullName : 'Giriş / Kayıt'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact Mobile/Tablet Navigation Rail */}
      {!examInProgress && (
        <div className="lg:hidden flex items-center justify-between border-t border-stone-200/80 dark:border-[#2b3166] bg-[#f5f6fb] dark:bg-[#0e1130] px-1 py-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#b8184c] dark:text-[#ff8fb0] font-semibold'
                    : 'text-stone-500 dark:text-slate-400'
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
