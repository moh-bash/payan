import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Headphones, Languages, MessageSquare, Search } from 'lucide-react';
import { ALL_LESSONS, CONVERSATION_SCENARIOS, CURRICULUM_VOCAB, LISTENING_TRACKS, READING_PASSAGES } from '../data';
import { useAppStore } from '../stores/useAppStore';

export const SearchPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const uiLang = useAppStore((s) => s.profile?.nativeLanguage ?? 'en');
  const isAr = uiLang === 'ar';
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        lessons: ALL_LESSONS.slice(0, 4),
        vocab: CURRICULUM_VOCAB.slice(0, 6),
        readings: READING_PASSAGES.slice(0, 2),
        listening: LISTENING_TRACKS.slice(0, 2),
        convos: CONVERSATION_SCENARIOS,
      };
    }
    return {
      lessons: ALL_LESSONS.filter((l) => l.title.en.toLowerCase().includes(q) || l.title.ar.includes(q)),
      vocab: CURRICULUM_VOCAB.filter((v) => v.word.toLowerCase().includes(q) || v.translation.toLowerCase().includes(q) || v.topic.toLowerCase().includes(q)),
      readings: READING_PASSAGES.filter((r) => r.title.toLowerCase().includes(q) || r.titleTranslation.toLowerCase().includes(q)),
      listening: LISTENING_TRACKS.filter((t) => t.title.en.toLowerCase().includes(q) || t.title.ar.includes(q) || t.topic.toLowerCase().includes(q)),
      convos: CONVERSATION_SCENARIOS.filter((c) => c.title.en.toLowerCase().includes(q) || c.title.ar.includes(q)),
    };
  }, [query]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
        {isAr ? 'البحث الشامل' : 'Search'}
      </h1>
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-4" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAr ? 'ابحث في الدروس والمفردات والقراءة والمحادثات…' : 'Search lessons, vocabulary, readings, or dialogues…'}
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
                  <span className="text-sm font-medium text-[var(--ink)]">{isAr ? l.title.ar : l.title.en}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{l.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.vocab.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" /> {isAr ? 'المفردات' : 'Vocabulary'}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.vocab.slice(0, 12).map((v) => (
                <button key={v.id} type="button" onClick={() => navigate('vocabulary')} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{v.word} — <span className="text-[var(--ink-secondary)] font-normal">{v.translation}</span></span>
                  <span className="text-xs text-[var(--ink-muted)]">{v.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.readings.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> {isAr ? 'القراءة' : 'Readings'}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.readings.map((r) => (
                <button key={r.id} type="button" onClick={() => navigate('reading', { readingId: r.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{r.title} · {r.titleTranslation}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{r.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.listening.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5" /> {isAr ? 'الاستماع' : 'Listening'}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.listening.map((t) => (
                <button key={t.id} type="button" onClick={() => navigate('listening', { listeningId: t.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{isAr ? t.title.ar : t.title.en}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{t.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {results.convos.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> {isAr ? 'المحادثات' : 'Conversations'}
            </h2>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {results.convos.map((c) => (
                <button key={c.id} type="button" onClick={() => navigate('conversations', { conversationId: c.id })} className="w-full py-3 text-start flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-[var(--ink)]">{isAr ? c.title.ar : c.title.en}</span>
                  <span className="text-xs font-mono-data text-[var(--ink-muted)]">{c.level}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
        <Headphones className="w-3.5 h-3.5" />
        <span>{LISTENING_TRACKS.length} listening tracks also available in the Listening Center.</span>
      </p>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const isAr = profile?.nativeLanguage === 'ar';

  return (
    <div className="min-h-screen bg-[var(--canvas)] p-6">
      <div className="max-w-3xl mx-auto space-y-6 py-8">
        <button
          type="button"
          onClick={() => navigate(profile?.onboardingCompleted ? 'dashboard' : 'landing')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{isAr ? 'رجوع' : 'Back'}</span>
        </button>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 space-y-5">
          <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
            {isAr ? 'عن منصة بيان' : 'About Bayān'}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
            {isAr
              ? 'بيان منصة تعليمية ثنائية اللغة تعمل محلياً على جهازك دون الحاجة لإنشاء حساب أو اشتراك مدفوع. صُمّمت لمساعدة الناطقين بالعربية على إتقان الإنجليزية، وغير الناطقين بالعربية على تعلّم العربية الفصحى المشكولة.'
              : 'Bayān is an offline-first, bilingual learning studio designed for two parallel journeys: teaching vocalized Modern Standard Arabic to non-native speakers, and teaching natural contemporary English to native Arabic speakers.'}
          </p>
          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)] text-sm text-[var(--ink-secondary)]">
            <div>
              <h2 className="font-semibold text-[var(--ink)]">Offline-first privacy</h2>
              <p className="mt-1 text-xs leading-relaxed">All progress, saved words, SM-2 intervals, and bookmarks remain in IndexedDB inside your browser with full JSON export/import.</p>
            </div>
            <div>
              <h2 className="font-semibold text-[var(--ink)]">Verified vs. AI-generated</h2>
              <p className="mt-1 text-xs leading-relaxed">Core lessons, alphabets, readings, and dialogues are curated locally. Optional BYOK AI outputs are schema-validated and clearly labeled for human review.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
