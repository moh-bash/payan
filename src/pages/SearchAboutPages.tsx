import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Headphones, Languages, MessageSquare, Search } from 'lucide-react';
import { resolveLocalizedText, UI_COPY } from '../config/i18n';
import { ALL_LESSONS, CONVERSATION_SCENARIOS, CURRICULUM_VOCAB, LISTENING_TRACKS, READING_PASSAGES } from '../data';
import { COMMUNICATION_SCENARIOS } from '../data/scenarios/library';
import { useAppStore } from '../stores/useAppStore';

export const SearchPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const uiLang = useAppStore((s) => s.profile?.nativeLanguage ?? 'en');
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allConvos = [...COMMUNICATION_SCENARIOS, ...CONVERSATION_SCENARIOS];
    if (!q) {
      return {
        lessons: ALL_LESSONS.slice(0, 4),
        vocab: CURRICULUM_VOCAB.slice(0, 6),
        readings: READING_PASSAGES.slice(0, 2),
        listening: LISTENING_TRACKS.slice(0, 2),
        convos: allConvos.slice(0, 8),
      };
    }
    return {
      lessons: ALL_LESSONS.filter(
        (l) =>
          l.title.en.toLowerCase().includes(q) ||
          l.title.ar.includes(q) ||
          (l.title.fr?.toLowerCase().includes(q) ?? false) ||
          (l.title.es?.toLowerCase().includes(q) ?? false)
      ),
      vocab: CURRICULUM_VOCAB.filter(
        (v) =>
          v.word.toLowerCase().includes(q) ||
          v.translation.toLowerCase().includes(q) ||
          v.topic.toLowerCase().includes(q)
      ),
      readings: READING_PASSAGES.filter(
        (r) => r.title.toLowerCase().includes(q) || r.titleTranslation.toLowerCase().includes(q)
      ),
      listening: LISTENING_TRACKS.filter(
        (t) =>
          t.title.en.toLowerCase().includes(q) ||
          t.title.ar.includes(q) ||
          t.topic.toLowerCase().includes(q)
      ),
      convos: allConvos.filter(
        (c) =>
          c.title.en.toLowerCase().includes(q) ||
          c.title.ar.includes(q) ||
          (c.title.fr?.toLowerCase().includes(q) ?? false) ||
          (c.title.es?.toLowerCase().includes(q) ?? false)
      ),
    };
  }, [query]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
        {copy.nav.search}
      </h1>
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-4" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.common.searchPlaceholder}
          className="w-full ps-11 pe-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
        />
      </div>

      <div className="space-y-6">
        {results.lessons.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" /> {isAr ? 'الدروس' : 'Lessons'}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.lessons.map((l) => (
                <button key={l.id} type="button" onClick={() => navigate('lesson', { lessonId: l.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{resolveLocalizedText(l.title, uiLang)}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{l.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.vocab.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" /> {copy.nav.vocabulary}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.vocab.slice(0, 12).map((v) => (
                <button key={v.id} type="button" onClick={() => navigate('vocabulary')} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">
                    <span dir="rtl" className="font-arabic text-base">{v.word}</span> — <span className="text-[var(--ink-secondary)] font-normal">{v.translation}</span>
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">{v.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.readings.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> {copy.nav.reading}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.readings.map((r) => (
                <button key={r.id} type="button" onClick={() => navigate('reading', { readingId: r.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">
                    <span dir="rtl" className="font-arabic text-base">{r.title}</span> · {r.titleTranslation}
                  </span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{r.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.listening.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5" /> {copy.nav.listening}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.listening.map((t) => (
                <button key={t.id} type="button" onClick={() => navigate('listening', { listeningId: t.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{resolveLocalizedText(t.title, uiLang)}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{t.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.convos.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> {copy.nav.conversations}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.convos.map((c) => (
                <button key={c.id} type="button" onClick={() => navigate('conversations', { conversationId: c.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{resolveLocalizedText(c.title, uiLang)}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{c.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
        <Headphones className="w-3.5 h-3.5" />
        <span>{LISTENING_TRACKS.length} Arabic listening tracks also available in the Listening Center.</span>
      </p>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];

  return (
    <div className="min-h-screen bg-[var(--canvas)] p-6">
      <div className="max-w-3xl mx-auto space-y-6 py-8">
        <button
          type="button"
          onClick={() => navigate(profile?.onboardingCompleted ? 'dashboard' : 'landing')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{copy.common.back}</span>
        </button>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 space-y-5">
          <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
            {isAr ? 'عن منصة بيان' : uiLang === 'fr' ? 'À propos de Bayān' : uiLang === 'es' ? 'Acerca de Bayān' : 'About Bayān'}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
            {isAr
              ? 'بيان منصة محلية مخصصة لتعلم اللغة العربية الفصحى المشكولة دون الحاجة لإنشاء حساب أو اشتراك مدفوع، مع دعم واجهات متعددة اللغات (الإنجليزية والفرنسية والإسبانية والعربية).'
              : 'Bayān is an offline-first Arabic learning studio built around vocalized Modern Standard Arabic, supporting English, French, and Spanish interface languages (with optional Arabic RTL UI).'}
          </p>
          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)] text-sm text-[var(--ink-secondary)]">
            <div>
              <h2 className="font-semibold text-[var(--ink)]">Offline-first privacy</h2>
              <p className="mt-1 text-xs leading-relaxed">All Arabic progress, saved words, SM-2 intervals, bookmarks, and archived legacy records remain in IndexedDB inside your browser with full 10-table JSON export/import.</p>
            </div>
            <div>
              <h2 className="font-semibold text-[var(--ink)]">Verified vs. AI-generated</h2>
              <p className="mt-1 text-xs leading-relaxed">Core Arabic lessons, script foundations, readings, and dialogues are curated locally. Optional AI tutor outputs are schema-validated and clearly labeled for human review.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
