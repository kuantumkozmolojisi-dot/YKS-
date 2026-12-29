import React from 'react';
import {
  BarChart2,
  BookOpen,
  Bot,
  Clock,
  Feather,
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
    { id: 'yazar-eser', label: 'Yazar–Eser', icon: Feather },
    { id: 'duels', label: 'Düello', icon: Swords },
    { id: 'rooms', label: 'Kütüphane', icon: Clock },
    { id: 'community', label: 'Topluluk', icon: Users },
  ];

  const utilities = [
    { id: 'results', label: 'Sonuçlar', icon: BarChart2 },
    { id: 'ai-coach', label: 'AI Koç', icon: Bot },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ];

  const brand = (
    <button onClick={() => setActiveTab('dashboard')} className="inline-flex items-center gap-2.5 whitespace-nowrap">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="8" className="fill-[#c81e5b]" />
              <path
                d="M8.5 8L14 15.2L19.5 8M14 15.2V20.5"
                className="stroke-white "
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
      <span className="hidden min-[430px]:inline lg:inline font-display text-xl font-extrabold tracking-tight">YKS Master</span>
    </button>
  );

  const themeButton = (
    <button onClick={toggleDark} aria-label="Tema değiştir" title={isDark ? 'Açık tema' : 'Koyu tema'} className="rail-icon">
      {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
    </button>
  );

  const accountButton = (wide: boolean) => (
    <button onClick={onOpenAuth} aria-label="Hesap" className={`btn-primary inline-flex items-center justify-center gap-2 text-sm ${wide ? 'w-full px-4 py-3' : 'px-3.5 py-2'}`}>
      <User className="w-4 h-4 shrink-0" />
      <span className={`truncate max-w-[120px] ${wide ? '' : 'hidden sm:inline'}`}>{currentUser ? currentUser.fullName : 'Giriş yap'}</span>
    </button>
  );

  const railLink = (item: (typeof navItems)[number]) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return (
      <button key={item.id} onClick={() => setActiveTab(item.id)} aria-current={active ? 'page' : undefined} className="rail-link">
        <Icon className="w-[18px] h-[18px] shrink-0" />
        {item.label}
      </button>
    );
  };

  return (
    <>
      {/* Masaüstü: yan menü */}
      <aside className="hidden lg:flex fixed inset-y-3 left-3 z-40 w-56 flex-col gap-6 rounded-3xl p-4 app-panel">
        <div className="px-2 pt-1">{brand}</div>
        {!examInProgress && (
          <>
            <nav className="flex flex-col gap-1" aria-label="Ana menü">{navItems.map(railLink)}</nav>
            <div className="flex flex-col gap-1 border-t border-stone-200 dark:border-[#2b3166] pt-4">{utilities.map(railLink)}</div>
          </>
        )}
        <div className="mt-auto space-y-3">
          <PWAInstallButton />
          <div className="flex justify-end">{themeButton}</div>
          {accountButton(true)}
        </div>
      </aside>

      {/* Mobil: üst çubuk */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-2 px-4 h-16 app-panel !border-x-0 !border-t-0">
        {brand}
        <div className="flex items-center">
          {!examInProgress &&
            utilities.map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="rail-icon" aria-label={item.label} aria-current={activeTab === item.id ? 'page' : undefined}>
                <item.icon className="w-[18px] h-[18px]" />
              </button>
            ))}
          {themeButton}
          {accountButton(false)}
        </div>
      </header>

      {/* Mobil: alt sekme çubuğu ve hızlı erişim */}
      {!examInProgress && (
        <nav aria-label="Alt menü" className="lg:hidden fixed inset-x-2 bottom-2 z-40 rounded-3xl p-1.5 app-panel">
          <div className="grid grid-cols-7">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="tab-item" aria-current={activeTab === item.id ? 'page' : undefined}>
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </>
  );
};
