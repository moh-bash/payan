import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Island,
  Shell,
  Sidebar,
  SidebarBrand,
  SidebarGroup,
  SidebarLink,
  Topbar,
  TopbarTitle,
} from '@insiyab/react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Headphones,
  Home,
  Languages,
  Layers,
  Menu,
  MessageSquare,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { INTERFACE_LANGUAGES, UI_COPY } from '../../config/i18n';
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
  const isOnline = useOnlineStatus();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const uiLang = profile?.nativeLanguage ?? 'en';
  const copy = UI_COPY[uiLang];
  const langMeta = INTERFACE_LANGUAGES[uiLang];
  const dueCount = vocabulary.filter((v) => isWordDueForReview(v)).length;

  const learnNav: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: Home },
    { id: 'path', label: copy.nav.path, icon: Compass },
    { id: 'vocabulary', label: copy.nav.vocabulary, icon: Languages },
    { id: 'review', label: copy.nav.review, icon: RotateCw, badge: dueCount > 0 ? dueCount : undefined },
  ];

  const practiceNav: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'studio', label: copy.nav.studio, icon: Layers },
    { id: 'reading', label: copy.nav.reading, icon: BookOpen },
    { id: 'listening', label: copy.nav.listening, icon: Headphones },
    { id: 'conversations', label: copy.nav.conversations, icon: MessageSquare },
    { id: 'ai-tutor', label: copy.nav.aiTutor, icon: Sparkles },
  ];

  const trackNav: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'progress', label: copy.nav.progress, icon: BarChart3 },
    { id: 'settings', label: copy.nav.settings, icon: Settings },
  ];

  const allNav = [...learnNav, ...practiceNav, ...trackNav];

  const mobileNav: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: Home },
    { id: 'path', label: copy.nav.path, icon: Compass },
    { id: 'review', label: copy.nav.review, icon: RotateCw },
    { id: 'reading', label: copy.nav.reading, icon: BookOpen },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: RouteId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(id);
  };

  const sidebar = (
    <Sidebar
      label={uiLang === 'ar' ? 'القائمة الرئيسية' : 'Primary navigation'}
      brand={
        <SidebarBrand
          href="#dashboard"
          onClick={(e) => handleNavClick(e, 'dashboard')}
          mark={<BayanLogoMark className="w-6 h-6" />}
          name={copy.brandName}
          sub={`${copy.targetLabel} · ${profile?.currentLevel ?? 'A0'}`}
        />
      }
      bottom={
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="ins-btn ins-btn--secondary ins-btn--sm ins-btn--full justify-between"
          >
            <span className="truncate">{copy.common.interfaceLanguage}</span>
            <span className="text-[var(--brand)] font-semibold shrink-0 uppercase">{langMeta.code}</span>
          </button>
          <PWAInstallButton className="w-full justify-center" />
        </div>
      }
    >
      <SidebarGroup label={copy.groups.learn}>
        {learnNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.id || (item.id === 'path' && route === 'lesson');
          return (
            <SidebarLink
              key={item.id}
              href={`#${item.id}`}
              current={active}
              icon={<Icon />}
              badge={item.badge}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              {item.label}
            </SidebarLink>
          );
        })}
      </SidebarGroup>

      <SidebarGroup label={copy.groups.practice}>
        {practiceNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <SidebarLink
              key={item.id}
              href={`#${item.id}`}
              current={active}
              icon={<Icon />}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              {item.label}
            </SidebarLink>
          );
        })}
      </SidebarGroup>

      <SidebarGroup label={copy.groups.workspace}>
        {trackNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <SidebarLink
              key={item.id}
              href={`#${item.id}`}
              current={active}
              icon={<Icon />}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              {item.label}
            </SidebarLink>
          );
        })}
      </SidebarGroup>
    </Sidebar>
  );

  const currentTitle =
    route === 'lesson'
      ? copy.nav.path
      : route === 'search'
        ? copy.nav.search
        : allNav.find((n) => n.id === route)?.label ?? copy.brandName;

  const topbar = (
    <Topbar
      start={
        <>
          <Island
            as="button"
            variant="brand"
            className="lg:hidden cursor-pointer"
            onClick={() => navigate('dashboard')}
          >
            <BayanLogoMark className="w-5 h-5" />
            <span className="font-semibold text-sm">{copy.brandName}</span>
          </Island>
          <TopbarTitle
            className="hidden lg:flex"
            title={currentTitle}
            sub={`${copy.targetLabel} · ${profile?.currentLevel ?? 'A0'}`}
          />
        </>
      }
      end={
        <Island
          as="button"
          onClick={() => navigate('search')}
          aria-label={copy.nav.search}
          className="cursor-pointer gap-2 px-3 text-xs font-medium min-h-[38px]"
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">{copy.nav.search}</span>
        </Island>
      }
    />
  );

  return (
    <div className="min-h-screen overflow-x-clip">
      <Shell sidebar={sidebar} topbar={topbar} contentClassName="ins-stack max-w-[1240px] w-full mx-auto">
        {!isOnline && (
          <div className="ins-alert ins-alert--warn flex items-center gap-2 text-xs font-medium">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.common.offlineNotice}</span>
          </div>
        )}
        {children}
      </Shell>

      {/* Flat iPhone-style Docked Mobile Bottom Tab Bar */}
      <nav className="bayan-mobile-tabbar lg:hidden" aria-label="Mobile navigation">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.id || (item.id === 'path' && route === 'lesson');
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(item.id);
              }}
              className={`bayan-mobile-tab cursor-pointer ${active ? 'is-active' : ''}`}
            >
              <span className="bayan-mobile-tab-ico">
                <Icon className="w-[22px] h-[22px]" />
                {item.id === 'review' && dueCount > 0 && (
                  <span className="bayan-mobile-tab-badge">{dueCount > 9 ? '9+' : dueCount}</span>
                )}
              </span>
              <span className="bayan-mobile-tab-label">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-current={mobileMenuOpen ? 'page' : undefined}
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`bayan-mobile-tab cursor-pointer ${mobileMenuOpen ? 'is-active' : ''}`}
        >
          <span className="bayan-mobile-tab-ico">
            {mobileMenuOpen ? <X className="w-[22px] h-[22px]" /> : <Menu className="w-[22px] h-[22px]" />}
          </span>
          <span className="bayan-mobile-tab-label">{copy.nav.more}</span>
        </button>
      </nav>

      {/* Mobile Full Navigation Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px] cursor-pointer"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={copy.common.allSections}
              initial={shouldReduceMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={shouldReduceMotion ? undefined : { y: '100%' }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative z-10 rounded-t-3xl bg-[var(--surface-solid)] border-t border-[var(--border)] px-4 pt-2.5 pb-[calc(env(safe-area-inset-bottom,0px)+5.25rem)] max-h-[82vh] overflow-y-auto space-y-4 shadow-2xl"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto" aria-hidden="true" />
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-sm text-[var(--ink)]">{copy.common.allSections}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="ins-close ins-close--sm"
                  aria-label={copy.common.close}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {allNav.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id || (item.id === 'path' && route === 'lesson');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate(item.id);
                      }}
                      className={`ins-btn ins-btn--sm justify-start min-h-[44px] active:scale-[0.98] transition-transform ${
                        active ? 'ins-btn--primary' : 'ins-btn--secondary'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('settings');
                  }}
                  className="ins-btn ins-btn--secondary ins-btn--sm flex-1 min-h-[42px]"
                >
                  {copy.common.interfaceLanguage}: {langMeta.code.toUpperCase()}
                </button>
                <PWAInstallButton className="flex-1 justify-center min-h-[42px]" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
