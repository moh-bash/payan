import React, { useMemo } from 'react';
import { Button, Glass } from '@insiyab/react';
import { ArrowRight, BookOpen, Compass, HardDrive, Headphones, MessageSquare } from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_VOCAB, READING_PASSAGES } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { EditorialImage } from '../components/illustrations/EditorialImage';

const HERO_STUDY_IMG = '/src/assets/images/hero_bilingual_study_1797803187709.jpg';
const MARKET_IMG = '/src/assets/images/reading_old_market_1797803190203.jpg';

export const LandingPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);

  const startPath = () => {
    if (profile?.onboardingCompleted) {
      navigate('dashboard');
      return;
    }
    navigate('onboarding');
  };

  const openReading = (readingId: string) => {
    navigate('reading', { readingId });
  };

  const featuredReadings = useMemo(() => {
    const preferredOrder = ['read-ar-3', 'read-ar-4', 'read-ar-1'];
    const ordered = preferredOrder
      .map((id) => READING_PASSAGES.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return ordered.length >= 3 ? ordered.slice(0, 3) : READING_PASSAGES.slice(0, 3);
  }, []);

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
            <a href="#curriculum" className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0">Curriculum</a>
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
              {profile?.onboardingCompleted ? 'Continue Learning' : 'Start Learning'}
            </Button>
          </div>
        </Glass>
      </div>

      <main id="top" className="max-w-[1200px] mx-auto px-6">
        {/* Hero Split */}
        <section className="py-12 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[var(--ink-muted)] tracking-wide">
              Modern Standard Arabic · A0 to C2 · Interface in EN · FR · ES
            </p>
            <h1
              className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-[var(--ink)]"
              style={{ textWrap: 'balance' }}
            >
              Structured fluency in Modern Standard Arabic, right on your device.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-xl">
              Learn vocalized Arabic from the first connected letter through authentic reading, guided listening, and everyday dialogue. Read real stories, tap any Arabic word for its meaning, and keep every review offline.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button type="button" variant="primary" size="lg" lift onClick={startPath} className="whitespace-nowrap">
                <span>{profile?.onboardingCompleted ? 'Open Dashboard' : 'Start Arabic Path'}</span>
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
              <span>Full tashkīl &amp; SM-2 reviews</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[320px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[var(--border)]">
              <EditorialImage
                src={HERO_STUDY_IMG}
                alt="Sunlit wooden study desk with an open Arabic notebook, hardcover book, fountain pen, and coffee cup"
                fallbackScene="library"
                fallbackLabel="Bayān Arabic Learning Studio"
                loading="eager"
                className="w-full h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 sm:p-7 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-white/80">Vocalized Modern Standard Arabic</p>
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
            { value: `${READING_PASSAGES.length}`, label: 'Arabic reading stories', sub: 'Breakfast, school, café & market' },
            { value: `${ALL_LESSONS.length}`, label: 'Arabic lessons', sub: 'Foundations & Book 1 curriculum' },
            { value: `${CURRICULUM_VOCAB.length}`, label: 'Core Arabic words', sub: 'With audio & SM-2 scheduling' },
            { value: 'EN·FR·ES', label: 'Interface languages', sub: 'With optional Arabic RTL UI' },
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
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]" style={{ textWrap: 'balance' }}>
              Read everyday Arabic stories with instant word lookup
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)]">
              Explore breakfast routines, classroom life, and neighborhood mornings with toggleable diacritics. Click any story to open it right away.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {featuredReadings.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => openReading(story.id)}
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
                    dir="rtl"
                    className="mt-2.5 font-arabic text-xl font-bold text-[var(--ink)] leading-snug"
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
              <span>Browse all {READING_PASSAGES.length} Arabic passages</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </section>

        {/* Single Focused Arabic Learning Track */}
        <section id="curriculum" className="py-16 border-t border-[var(--border)]">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]" style={{ textWrap: 'balance' }}>
              One focused Arabic curriculum, from first script to real dialogue
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[var(--ink-secondary)]">
              Study a single unified Modern Standard Arabic curriculum with your preferred explanation language — switch interface language anytime in Settings without losing progress.
            </p>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={startPath}
              className="w-full group text-start rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer grid md:grid-cols-12"
            >
              <div className="md:col-span-5 aspect-[16/10] md:aspect-auto w-full overflow-hidden">
                <EditorialImage
                  src={MARKET_IMG}
                  alt="Sunlit stone market street with bread baskets and woven textiles"
                  fallbackScene="travel"
                  fallbackLabel="Modern Standard Arabic"
                  className="w-full h-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-bold text-[var(--ink)]">Modern Standard Arabic (MSA)</h3>
                  <span className="font-arabic text-2xl font-semibold text-[var(--sage)]">اَلْعَرَبِيَّةُ الْفُصْحَى</span>
                </div>
                <p className="mt-2.5 text-xs text-[var(--ink-muted)]">
                  Target: Arabic (ar) · Interface: English, Français, Español · Full diacritics
                </p>
                <p className="mt-3 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                  Master the Arabic script, connecting forms, short vowels (tashkīl), nominal and verbal sentences, everyday readings from breakfast to school, and guided role-play conversations — backed by SM-2 spaced repetition.
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] group-hover:underline">
                  <span>{profile?.onboardingCompleted ? 'Continue Arabic path' : 'Start learning Arabic'}</span>
                  <ArrowRight className="w-4 h-4" />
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
                desc: 'Clear stages from Arabic script and vowels through grammar, reading, and fluent dialogue.',
              },
              {
                icon: BookOpen,
                title: '02. Click Any Word',
                desc: 'Tap any Arabic word inside lessons or passages to inspect meaning, pronunciation, and save it.',
              },
              {
                icon: Headphones,
                title: '03. Active Recall & Audio',
                desc: 'SM-2 spaced repetition flashcards paired with normal and slow Arabic Text-to-Speech playback.',
              },
              {
                icon: MessageSquare,
                title: '04. Real Scenarios',
                desc: 'Role-play cafés, first meetings, and everyday exchanges with guided or free Arabic responses.',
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
                All Arabic lessons, saved vocabulary, review intervals, reading history, and streaks are stored locally in IndexedDB with full JSON export and import. Optional AI tutoring runs through the built-in server-side Gemini endpoint only when you choose to use it.
              </p>
            </div>
            <Button type="button" variant="primary" size="lg" onClick={startPath} className="whitespace-nowrap shrink-0">
              {profile?.onboardingCompleted ? 'Open Dashboard' : 'Create Local Profile'}
            </Button>
          </Glass>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8 mt-4">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <span>Bayān · Arabic Learning Studio (EN · FR · ES Interface)</span>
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
