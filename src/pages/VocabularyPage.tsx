import React, { useMemo, useState } from 'react';
import { Bookmark, Plus, Search, Star, Trash2 } from 'lucide-react';
import { getAllVocabForDirection } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';

export const VocabularyPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const savedVocab = useAppStore((s) => s.vocabulary);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const toggleFavoriteWord = useAppStore((s) => s.toggleFavoriteWord);
  const deleteVocabularyWord = useAppStore((s) => s.deleteVocabularyWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const ttsLang = direction === 'en-to-ar' ? 'ar-SA' : 'en-US';

  const [tab, setTab] = useState<'saved' | 'curriculum'>('saved');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [newPron, setNewPron] = useState('');
  const [newExample, setNewExample] = useState('');

  const myWords = useMemo(
    () =>
      savedVocab
        .filter((v) => v.direction === direction)
        .filter(
          (v) =>
            !query.trim() ||
            v.word.toLowerCase().includes(query.toLowerCase()) ||
            v.translation.toLowerCase().includes(query.toLowerCase())
        ),
    [savedVocab, direction, query]
  );

  const curriculumWords = useMemo(
    () =>
      getAllVocabForDirection(direction).filter(
        (v) =>
          !query.trim() ||
          v.word.toLowerCase().includes(query.toLowerCase()) ||
          v.translation.toLowerCase().includes(query.toLowerCase()) ||
          v.topic.toLowerCase().includes(query.toLowerCase())
      ),
    [direction, query]
  );

  const savedIds = useMemo(() => new Set(savedVocab.map((v) => v.id)), [savedVocab]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;
    await saveVocabularyWord({
      id: `custom-${Date.now()}`,
      word: newWord.trim(),
      translation: newTranslation.trim(),
      direction,
      pronunciation: newPron.trim(),
      partOfSpeech: 'custom',
      exampleSentence: newExample.trim(),
      exampleTranslation: '',
      level: profile?.currentLevel ?? 'A1',
      topic: 'Personal',
      source: 'user',
    });
    setNewWord('');
    setNewTranslation('');
    setNewPron('');
    setNewExample('');
    setShowAdd(false);
    setTab('saved');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {isAr ? `${myWords.length} كلمة محفوظة · ${curriculumWords.length} من المنهج` : `${myWords.length} saved · ${curriculumWords.length} in curriculum`}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            {isAr ? 'بنك المفردات' : 'Vocabulary'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium hover:bg-[var(--brand-hover)] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة كلمة' : 'Add Word'}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 grid sm:grid-cols-2 gap-3.5">
          <input
            type="text"
            required
            dir={direction === 'en-to-ar' ? 'rtl' : 'ltr'}
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder={isAr ? 'الكلمة المستهدفة' : 'Target word (Arabic or English)'}
            className="px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
          />
          <input
            type="text"
            required
            value={newTranslation}
            onChange={(e) => setNewTranslation(e.target.value)}
            placeholder={isAr ? 'المعنى' : 'Translation'}
            className="px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
          />
          <input
            type="text"
            value={newPron}
            onChange={(e) => setNewPron(e.target.value)}
            placeholder={isAr ? 'النطق (اختياري)' : 'Pronunciation (optional)'}
            className="px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
          />
          <input
            type="text"
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
            placeholder={isAr ? 'جملة مثال (اختياري)' : 'Example sentence (optional)'}
            className="px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg text-xs text-[var(--ink-secondary)] cursor-pointer">
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer">
              {isAr ? 'حفظ الكلمة' : 'Save Word'}
            </button>
          </div>
        </form>
      )}

      {/* Search + Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-[var(--surface-subtle)]">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              tab === 'saved' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            {isAr ? `كلماتك المحفوظة (${myWords.length})` : `My Deck (${myWords.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('curriculum')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              tab === 'curriculum' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            {isAr ? `معجم المنهج (${curriculumWords.length})` : `Curriculum Lexicon (${curriculumWords.length})`}
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'ابحث في الكلمات…' : 'Search words…'}
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--ink)]"
          />
        </div>
      </div>

      {/* Word List */}
      {tab === 'saved' ? (
        myWords.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm text-[var(--ink-secondary)]">
              {isAr
                ? 'لم تحفظ كلمات بعد. يمكنك حفظ كلمات من معجم المنهج أو الضغط على أي كلمة داخل الدروس.'
                : 'No saved words yet. Add words from the Curriculum Lexicon or click any word inside lessons and reading passages.'}
            </p>
            <button
              type="button"
              onClick={() => setTab('curriculum')}
              className="mt-4 px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium cursor-pointer"
            >
              {isAr ? 'تصفح معجم المنهج' : 'Browse Curriculum Lexicon'}
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myWords.map((v) => (
              <div key={v.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span dir={direction === 'en-to-ar' ? 'rtl' : 'ltr'} className={`text-xl font-bold text-[var(--ink)] ${direction === 'en-to-ar' ? 'font-arabic' : 'font-display'}`}>
                      {v.word}
                    </span>
                    <div className="flex items-center gap-1">
                      <AudioButton text={v.word} lang={ttsLang} />
                      <button
                        type="button"
                        onClick={() => toggleFavoriteWord(v.id)}
                        aria-label="Favorite word"
                        className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--warning)] cursor-pointer"
                      >
                        <Star className={`w-3.5 h-3.5 ${v.favorite ? 'fill-[var(--warning)] text-[var(--warning)]' : ''}`} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {v.status ?? 'new'} · {v.topic} {v.ipa ? `· ${v.ipa}` : ''}
                  </p>
                  {v.exampleSentence && (
                    <p className="mt-2.5 text-xs text-[var(--ink-secondary)]">
                      <span className={direction === 'en-to-ar' ? 'font-arabic' : ''}>{v.exampleSentence}</span>
                    </p>
                  )}
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex justify-end">
                  <button
                    type="button"
                    onClick={() => deleteVocabularyWord(v.id)}
                    className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isAr ? 'حذف' : 'Remove'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {curriculumWords.map((v) => {
            const isSaved = savedIds.has(v.id);
            return (
              <div key={v.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span dir={direction === 'en-to-ar' ? 'rtl' : 'ltr'} className={`text-xl font-bold text-[var(--ink)] ${direction === 'en-to-ar' ? 'font-arabic' : 'font-display'}`}>
                      {v.word}
                    </span>
                    <AudioButton text={v.word} lang={ttsLang} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                  <p className="text-xs text-[var(--ink-muted)] font-mono-data mt-0.5">
                    {v.pronunciation} · {v.level} · {v.topic}
                  </p>
                  <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                    <span className={direction === 'en-to-ar' ? 'font-arabic' : ''}>{v.exampleSentence}</span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSaved}
                  onClick={() => saveVocabularyWord(v)}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium cursor-pointer disabled:cursor-default ${
                    isSaved
                      ? 'bg-[var(--sage-soft)] text-[var(--sage)]'
                      : 'border border-[var(--border-strong)] bg-[var(--canvas)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isSaved ? (isAr ? 'محفوظة' : 'In your deck') : (isAr ? 'إضافة إلى المراجعة' : 'Add to review')}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
