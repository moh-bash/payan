import React, { useEffect } from 'react';
import { InsiyabProvider } from '@insiyab/react';
import { X } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { AITutorPage } from './pages/AITutorPage';
import { ConversationCenterPage } from './pages/ConversationCenterPage';
import { DailyReviewPage } from './pages/DailyReviewPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LearningPathPage } from './pages/LearningPathPage';
import { LessonViewerPage } from './pages/LessonViewerPage';
import { ListeningCenterPage } from './pages/ListeningCenterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PlacementTestPage } from './pages/PlacementTestPage';
import { ProgressPage } from './pages/ProgressPage';
import { ReadingCenterPage } from './pages/ReadingCenterPage';
import { AboutPage, SearchPage } from './pages/SearchAboutPages';
import { SettingsPage } from './pages/SettingsPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { useAppStore } from './stores/useAppStore';

export default function App() {
  const init = useAppStore((s) => s.init);
  const initialized = useAppStore((s) => s.initialized);
  const route = useAppStore((s) => s.route);
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);
  const uiLang = useAppStore((s) => s.profile?.nativeLanguage ?? 'en');

  useEffect(() => {
    init();
  }, [init]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-[var(--canvas)] flex items-center justify-center">
        <p className="text-sm text-[var(--ink-muted)] font-display">Bayān</p>
      </div>
    );
  }

  let content: React.ReactNode;

  if (route === 'landing') {
    content = <LandingPage />;
  } else if (route === 'onboarding') {
    content = <OnboardingPage />;
  } else if (route === 'placement') {
    content = <PlacementTestPage />;
  } else if (route === 'about') {
    content = <AboutPage />;
  } else {
    let page: React.ReactNode;
    switch (route) {
      case 'dashboard':
        page = <DashboardPage />;
        break;
      case 'path':
        page = <LearningPathPage />;
        break;
      case 'lesson':
        page = <LessonViewerPage />;
        break;
      case 'vocabulary':
        page = <VocabularyPage />;
        break;
      case 'review':
        page = <DailyReviewPage />;
        break;
      case 'reading':
        page = <ReadingCenterPage />;
        break;
      case 'listening':
        page = <ListeningCenterPage />;
        break;
      case 'conversations':
        page = <ConversationCenterPage />;
        break;
      case 'ai-tutor':
        page = <AITutorPage />;
        break;
      case 'progress':
        page = <ProgressPage />;
        break;
      case 'settings':
        page = <SettingsPage />;
        break;
      case 'search':
        page = <SearchPage />;
        break;
      default:
        page = <DashboardPage />;
    }
    content = <AppShell>{page}</AppShell>;
  }

  return (
    <InsiyabProvider
      lang={uiLang}
      brand={{ primary: '#0F6A73', accent: '#C85A38', persist: true }}
    >
      {content}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-5 end-4 z-50 flex flex-col gap-2 max-w-sm" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="ins-glass px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium text-[var(--ink)]"
            >
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </InsiyabProvider>
  );
}
