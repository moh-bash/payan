import React from 'react';
import { ArrowRight, BookOpen, Compass, HardDrive, Headphones, MessageSquare, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { HeroEditorialIllustration } from '../components/illustrations/Illustrations';

export const LandingPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const startPath = () => navigate('onboarding');

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between gap-8 border-b border-[var(--border)]">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0"
        >
          Bayān
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-secondary)]">
          <a href="#paths" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Paths</a>
          <a href="#methodology" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Methodology</a>
          <a href="#offline" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Offline</a>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={startPath}
            className="px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Learning
          </button>
        </div>
      </header>

      <main id="top" className="max-w-[1200px] mx-auto px-6">
        {/* Hero Split */}
        <section className="py-14 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[var(--ink-muted)] tracking-wide">
              Arabic ↔ English · A0 to C2 · Local-first &amp; offline
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight text-[var(--ink)]">
              Structured fluency in Arabic and English, right on your device.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-xl">
              Built for two learners at once: non-native speakers mastering vocalized Modern Standard Arabic, and Arabic speakers building natural contemporary English. No account required.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startPath}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                <span>Choose Your Path</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('placement')}
                className="px-5 py-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              >
                Take Placement Check
              </button>
            </div>
            <div className="mt-8 pt-6 border-t border-[var(--border)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-muted)]">
              <span>Zero accounts</span>
              <span aria-hidden="true">·</span>
              <span>IndexedDB persistence</span>
              <span aria-hidden="true">·</span>
              <span>Optional BYOK AI tutor</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="ms-auto inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                aria-label="Toggle theme"
              >
                {profile?.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{profile?.theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center">
            <HeroEditorialIllustration className="w-full h-full max-h-[420px]" />
          </div>
        </section>

        {/* Two Primary Paths */}
        <section id="paths" className="py-14 border-t border-[var(--border)]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
              Two complete learning directions
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[var(--ink-secondary)]">
              Switch directions anytime in the app without losing saved vocabulary, streaks, or lesson history.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => navigate('onboarding')}
              className="text-start rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 hover:border-[var(--border-strong)] transition-colors cursor-pointer group"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[var(--ink)]">Learn Arabic</h3>
                <span className="font-arabic text-2xl font-semibold text-[var(--sage)]">تَعَلَّمِ الْعَرَبِيَّةَ</span>
              </div>
              <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                English interface teaching Modern Standard Arabic with full diacritics (tashkīl), letter forms, connecting rules, nominal sentences, verb conjugation, and daily dialogues.
              </p>
              <p className="mt-5 text-xs font-medium text-[var(--accent)] group-hover:underline">
                Start from the Arabic alphabet →
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('onboarding')}
              dir="rtl"
              className="text-start rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 hover:border-[var(--border-strong)] transition-colors cursor-pointer group"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-arabic text-xl font-semibold text-[var(--ink)]">تَعَلَّمِ الإنجليزية</h3>
                <span className="font-display text-lg font-semibold text-[var(--sky)]">Learn English</span>
              </div>
              <p className="mt-3 font-arabic text-sm text-[var(--ink-secondary)] leading-relaxed">
                واجهة عربية كاملة تشرح القواعد والأصوات الإنجليزية بوضوح، مع مقارنة الفروق الصوتية مثل P/B و V/F، ومحادثات عملية، ومراجعة ذكية للمفردات.
              </p>
              <p className="mt-5 font-arabic text-xs font-medium text-[var(--accent)] group-hover:underline">
                ← ابدأ رحلة تعلّم الإنجليزية من الصفر
              </p>
            </button>
          </div>
        </section>

        {/* Methodology */}
        <section id="methodology" className="py-14 border-t border-[var(--border)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            Every skill in one calm study space
          </h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Compass,
                title: '01. Progressive Units',
                desc: 'Clear stages from script and sounds through grammar, reading, and fluent dialogue.',
              },
              {
                icon: BookOpen,
                title: '02. Click Any Word',
                desc: 'Tap any Arabic or English word inside lessons or passages to inspect meaning, IPA, and save it.',
              },
              {
                icon: Headphones,
                title: '03. Active Recall & Audio',
                desc: 'SM-2 spaced repetition flashcards paired with normal and slow Text-to-Speech playback.',
              },
              {
                icon: MessageSquare,
                title: '04. Real Scenarios',
                desc: 'Role-play cafés, first meetings, and travel exchanges with guided or free responses.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
                  <Icon className="w-5 h-5 text-[var(--sky)]" />
                  <h3 className="mt-4 font-display text-base font-semibold text-[var(--ink)]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Offline First */}
        <section id="offline" className="py-14 border-t border-[var(--border)]">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--sage)]">
                <HardDrive className="w-4 h-4" />
                <span>Private by architecture</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-[var(--ink)]">
                Your progress lives on your device, not a server.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                All lessons, saved vocabulary, review intervals, reading history, and streaks are stored locally in IndexedDB with full JSON export and import. Optional AI tutoring uses your own API key only when you choose to enable it.
              </p>
            </div>
            <button
              type="button"
              onClick={startPath}
              className="px-5 py-3 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Local Profile
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8 mt-6">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <span>Bayān · Bilingual Arabic &amp; English Learning Studio</span>
          <span>Offline-first PWA · No mandatory account or subscription</span>
        </div>
      </footer>
    </div>
  );
};
