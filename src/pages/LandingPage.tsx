import React, { useMemo, useState } from 'react';
import { Button, Glass } from '@insiyab/react';
import { ArrowRight, BookOpen, Compass, HardDrive, Headphones, MessageSquare, Moon, Sun } from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_VOCAB, READING_PASSAGES } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { EditorialImage } from '../components/illustrations/EditorialImage';
import type { LearningDirection } from '../types';

const HERO_STUDY_IMG = '/src/assets/images/hero_bilingual_study_1797803187709.jpg';
const MARKET_IMG = '/src/assets/images/reading_old_market_1797803190203.jpg';
const LIBRARY_IMG = '/src/assets/images/reading_library_books_1797803191604.jpg';

export const LandingPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const switchDirection = useAppStore((s) => s.switchDirection);

  const [previewDir, setPreviewDir] = useState<LearningDirection>('en-to-ar');

  const startPath = () => navigate('onboarding');

  const openDirection = async (dir: LearningDirection) => {
    if (profile?.onboardingCompleted) {
      await switchDirection(dir);
      navigate('dashboard');
      return;
    }
    navigate('onboarding');
  };

  const openReading = async (dir: LearningDirection, readingId: string) => {
    if (profile) {
      await switchDirection(dir);
    }
    navigate('reading', { readingId });
  };

  const featuredReadings = useMemo(() => {
    const dirPassages = READING_PASSAGES.filter((p) => p.direction === previewDir);
    const preferredOrder =
      previewDir === 'en-to-ar'
        ? ['read-ar-3', 'read-ar-4', 'read-ar-1']
        : ['read-en-3', 'read-en-4', 'read-en-1'];
    const ordered = preferredOrder
      .map((id) => dirPassages.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return ordered.length >= 3 ? ordered.slice(0, 3) : dirPassages.slice(0, 3);
  }, [previewDir]);

  const arabicLessonsCount = useMemo(
    () => ALL_LESSONS.filter((l) => l.direction === 'en-to-ar').length,
    []
  );
  const englishLessonsCount = useMemo(
    () => ALL_LESSONS.filter((l) => l.direction === 'ar-to-en').length,
    []
  );

  return (
    <div className="min-h-screen text-[var(--ink)]">
      {/* Strict 3-zone Top Bar Contract */}
      <div className="sticky top-0 z-30 px-4 pt-3">
        <Glass as="header" className="max-w-[1200px] mx-auto px-6 h-16 rounded-2xl flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 no-underline"
          >
            Bayān
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-secondary)]">
            <a href="#readings" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Readings</a>
            <a href="#paths" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Paths</a>
            <a href="#method" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Method</a>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={startPath}
              className="whitespace-nowrap"
            >
              Start Learning
            </Button>
          </div>
        </Glass>
      </div>

      <main id="top" className="max-w-[1200px] mx-auto px-6">
        {/* Hero Split */}
        <section className="py-12 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[var(--ink-muted)] tracking-wide">
              Arabic ↔ English · A0 to C2 · Local-first study studio
            </p>
            <h1
              className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-[var(--ink)]"
              style={{ textWrap: 'balance' }}
            >
              Structured fluency in Arabic and English, right on your device.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-xl">
              Built for two learners at once: non-native speakers mastering vocalized Modern Standard Arabic, and Arabic speakers building natural contemporary English. Read real stories, click any word, and keep every review offline.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button type="button" variant="primary" size="lg" lift onClick={startPath} className="whitespace-nowrap">
                <span>Choose Your Path</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => navigate('placement')}
                className="whitespace-nowrap"
              >
                Placement Check
              </Button>
            </div>
            <div className="mt-8 pt-6 border-t border-[var(--border)] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--ink-muted)]">
              <span>Zero accounts</span>
              <span aria-hidden="true">·</span>
              <span>Offline IndexedDB</span>
              <span aria-hidden="true">·</span>
              <span>Server-side AI tutor</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="ms-auto inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Toggle light and dark theme"
              >
                {profile?.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{profile?.theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[320px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[var(--border)]">
              <EditorialImage
                src={HERO_STUDY_IMG}
                alt="Sunlit wooden study desk with an open Arabic notebook, hardcover book, fountain pen, and coffee cup"
                fallbackScene="library"
                fallbackLabel="Bayān Bilingual Study Studio"
                loading="eager"
                className="w-full h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 sm:p-7 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-white/80">Everyday bilingual reading</p>
                  <p className="mt-1 font-arabic text-2xl font-semibold leading-tight" dir="rtl">
                    بَيَانٌ · وُضُوحٌ وَتَوَاصُلٌ
                  </p>
                </div>
                <p className="text-xs font-mono-data text-white/85 whitespace-nowrap shrink-0">
                  /ba.jaːn/ · Clarity
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Grounded Curriculum Summary Strip (Real Counts) */}
        <section className="py-8 border-y border-[var(--border)] grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: `${READING_PASSAGES.length}`, label: 'Illustrated reading stories', sub: 'Breakfast, school, café & market' },
            { value: `${arabicLessonsCount + englishLessonsCount}`, label: 'Structured lessons', sub: `${arabicLessonsCount} Arabic · ${englishLessonsCount} English` },
            { value: `${CURRICULUM_VOCAB.length}`, label: 'Core vocabulary words', sub: 'With audio & SM-2 scheduling' },
            { value: 'A0–C2', label: 'Two-way progression', sub: 'Full tashkīl & IPA guidance' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-mono-data tabular-nums text-2xl sm:text-3xl font-bold text-[var(--ink)]">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-[var(--ink)]">{stat.label}</p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{stat.sub}</p>
            </div>
          ))}
        </section>

        {/* Featured Illustrated Readings */}
        <section id="readings" className="py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]" style={{ textWrap: 'balance' }}>
                Read everyday stories with instant word lookup
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)]">
                Explore breakfast routines, classroom life, and neighborhood mornings. Click any story to open it right away.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setPreviewDir('en-to-ar')}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewDir === 'en-to-ar'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                Arabic Stories
              </button>
              <button
                type="button"
                onClick={() => setPreviewDir('ar-to-en')}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewDir === 'ar-to-en'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                English Stories
              </button>
            </div>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {featuredReadings.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => openReading(previewDir, story.id)}
                className="group text-start flex flex-col rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <EditorialImage
                    src={story.imageUrl}
                    alt={story.titleTranslation}
                    fallbackScene={story.illustrationKey}
                    fallbackLabel={story.topic}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                    <span>{story.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.readingTimeMin} min read</span>
                  </div>
                  <h3
                    dir={previewDir === 'en-to-ar' ? 'rtl' : 'ltr'}
                    className={`mt-2.5 text-lg font-bold text-[var(--ink)] leading-snug ${
                      previewDir === 'en-to-ar' ? 'font-arabic text-xl' : 'font-display'
                    }`}
                  >
                    {story.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)] line-clamp-2">
                    {story.titleTranslation}
                  </p>
                  <span className="mt-4 pt-3 border-t border-[var(--border)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] group-hover:underline">
                    <span>Read story</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('reading')}
              className="whitespace-nowrap"
            >
              <span>Browse all {READING_PASSAGES.length} reading passages</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </section>

        {/* Two Complete Learning Directions */}
        <section id="paths" className="py-16 border-t border-[var(--border)]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]" style={{ textWrap: 'balance' }}>
              Two complete learning directions
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[var(--ink-secondary)]">
              Switch between Arabic and English tracks anytime without losing saved vocabulary, streaks, or reading history.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => openDirection('en-to-ar')}
              className="group text-start rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/9] w-full overflow-hidden">
                <EditorialImage
                  src={MARKET_IMG}
                  alt="Sunlit stone market street with bread baskets and woven textiles"
                  fallbackScene="travel"
                  fallbackLabel="Modern Standard Arabic"
                  className="w-full h-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl font-bold text-[var(--ink)]">Learn Arabic</h3>
                  <span className="font-arabic text-2xl font-semibold text-[var(--sage)]">تَعَلَّمِ الْعَرَبِيَّةَ</span>
                </div>
                <p className="mt-2.5 text-xs text-[var(--ink-muted)]">English interface · EN → AR · Full diacritics</p>
                <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed flex-1">
                  Master Modern Standard Arabic with full tashkīl, letter forms, connecting rules, nominal sentences, everyday breakfast and school readings, and guided dialogues.
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] group-hover:underline">
                  <span>Start learning Arabic</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            <button
              type="button"
              dir="rtl"
              onClick={() => openDirection('ar-to-en')}
              className="group text-start rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/9] w-full overflow-hidden">
                <EditorialImage
                  src={LIBRARY_IMG}
                  alt="Sunlit library reading room with oak bookshelves and study tables"
                  fallbackScene="library"
                  fallbackLabel="تعلّم الإنجليزية"
                  className="w-full h-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-arabic text-xl font-bold text-[var(--ink)]">تَعَلَّمِ الإنجليزية</h3>
                  <span className="font-display text-lg font-semibold text-[var(--sky)]">Learn English</span>
                </div>
                <p className="mt-2.5 font-arabic text-xs text-[var(--ink-muted)]">واجهة عربية كاملة · AR → EN · نطق وصوتيات</p>
                <p className="mt-3 font-arabic text-sm text-[var(--ink-secondary)] leading-relaxed flex-1">
                  واجهة عربية واضحة تشرح القواعد والأصوات الإنجليزية مثل P/B و V/F، مع نصوص قرائية مصوّرة عن الفطور والمدرسة والمكتبة ومراجعة ذكية للمفردات.
                </p>
                <span className="mt-5 font-arabic inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] group-hover:underline">
                  <span>ابدأ تعلّم الإنجليزية</span>
                  <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Methodology — Clean Editorial Hairline Grid */}
        <section id="method" className="py-16 border-t border-[var(--border)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]" style={{ textWrap: 'balance' }}>
            Every skill in one calm study space
          </h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
                <div key={item.title} className="pt-5 border-t border-[var(--border-strong)]">
                  <Icon className="w-5 h-5 text-[var(--ins-primary)]" />
                  <h3 className="mt-4 font-display text-base font-semibold text-[var(--ink)]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Offline First */}
        <section className="py-16 border-t border-[var(--border)]">
          <Glass className="rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[var(--sage)]">
                <HardDrive className="w-4 h-4" />
                <span>Private by architecture · Works offline</span>
              </p>
              <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]" style={{ textWrap: 'balance' }}>
                Your progress lives on your device, not a server.
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                All lessons, saved vocabulary, review intervals, reading history, and streaks are stored locally in IndexedDB with full JSON export and import. Optional AI tutoring runs through the built-in server-side Gemini endpoint only when you choose to use it.
              </p>
            </div>
            <Button type="button" variant="primary" size="lg" onClick={startPath} className="whitespace-nowrap shrink-0">
              Create Local Profile
            </Button>
          </Glass>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8 mt-4">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <span>Bayān · Bilingual Arabic &amp; English Learning Studio</span>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('reading')} className="hover:text-[var(--ink)] cursor-pointer">
              Readings
            </button>
            <button type="button" onClick={() => navigate('placement')} className="hover:text-[var(--ink)] cursor-pointer">
              Placement Check
            </button>
            <button type="button" onClick={() => navigate('about')} className="hover:text-[var(--ink)] cursor-pointer">
              About
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
