import React from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Headphones,
  Home,
  Languages,
  MessageSquare,
  Moon,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  Sun,
  WifiOff,
} from 'lucide-react';
import { UI_COPY } from '../../config/i18n';
import { useOnlineStatus } from '../../hooks/usePWA';
import { isWordDueForReview } from '../../lib/spaced-repetition/sm2';
import { useAppStore } from '../../stores/useAppStore';
import type { RouteId } from '../../types';
import { BayanLogoMark } from '../illustrations/Illustrations';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const route = useAppStore((s) => s.route);
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const switchDirection = useAppStore((s) => s.switchDirection);
  const isOnline = useOnlineStatus();

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const copy = UI_COPY[uiLang];
  const dueCount = vocabulary.filter((v) => v.direction === direction && isWordDueForReview(v)).length;

  const navItems: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: Home },
    { id: 'path', label: copy.nav.path, icon: Compass },
    { id: 'vocabulary', label: copy.nav.vocabulary, icon: Languages },
    { id: 'review', label: copy.nav.review, icon: RotateCw, badge: dueCount > 0 ? dueCount : undefined },
    { id: 'reading', label: copy.nav.reading, icon: BookOpen },
    { id: 'listening', label: copy.nav.listening, icon: Headphones },
    { id: 'conversations', label: copy.nav.conversations, icon: MessageSquare },
    { id: 'ai-tutor', label: copy.nav.aiTutor, icon: Sparkles },
    { id: 'progress', label: copy.nav.progress, icon: BarChart3 },
    { id: 'settings', label: copy.nav.settings, icon: Settings },
  ];

  const mobileNav: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: Home },
    { id: 'path', label: copy.nav.path, icon: Compass },
    { id: 'review', label: copy.nav.review, icon: RotateCw },
    { id: 'reading', label: copy.nav.reading, icon: BookOpen },
    { id: 'settings', label: copy.nav.settings, icon: Settings },
  ];

  const nextDirection = direction === 'en-to-ar' ? 'ar-to-en' : 'en-to-ar';

  return (
    <div className="min-h-screen flex bg-[var(--canvas)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-e border-[var(--border)] bg-[var(--surface)] sticky top-0 h-screen">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <BayanLogoMark className="w-7 h-7 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[var(--ink)] whitespace-nowrap">
              {copy.brandName}
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id || (item.id === 'path' && route === 'lesson');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface-subtle)] text-[var(--ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]/60'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[var(--accent)]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-xs font-mono-data text-[var(--accent)] font-semibold shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border)] space-y-2.5">
          <button
            type="button"
            onClick={() => switchDirection(nextDirection)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
          >
            <span className="truncate">
              {direction === 'en-to-ar' ? 'Learning Arabic' : 'تعلّم الإنجليزية'}
            </span>
            <span className="text-[var(--sky)] shrink-0 ms-2">
              {direction === 'en-to-ar' ? 'Switch → EN' : 'تبديل ← AR'}
            </span>
          </button>
          <PWAInstallButton className="w-full justify-center" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="lg:hidden flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <BayanLogoMark className="w-6 h-6" />
              <span className="font-display text-base font-bold text-[var(--ink)] whitespace-nowrap">
                {copy.brandName}
              </span>
            </button>
            <p className="hidden lg:block text-xs text-[var(--ink-muted)] truncate">
              {direction === 'en-to-ar'
                ? `Learn Arabic (MSA) · ${profile?.currentLevel ?? 'A0'}`
                : `تعلّم الإنجليزية · ${profile?.currentLevel ?? 'A0'}`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('search')}
              aria-label={copy.nav.search}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{copy.nav.search}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="p-2 rounded-lg border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              {profile?.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {!isOnline && (
          <div className="px-4 sm:px-8 py-2 bg-[var(--warning-soft)] border-b border-[var(--border)] flex items-center gap-2 text-xs text-[var(--warning)] font-medium">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.common.offlineNotice}</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 pb-24 lg:pb-12 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (compact, well under 15% height cap) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[var(--border)] bg-[var(--surface)] grid grid-cols-5"
        aria-label="Mobile navigation"
      >
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.id || (item.id === 'path' && route === 'lesson');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
