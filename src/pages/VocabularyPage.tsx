import React, { useMemo, useState } from 'react';
import { Badge, Button, Card, Empty, Input, PageHead, Panel, Search as InsSearch, Seg } from '@insiyab/react';
import { Bookmark, BookOpen, Plus, Search, Star, Trash2 } from 'lucide-react';
import { UI_COPY } from '../config/i18n';
import { CURRICULUM_VOCAB } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';

export const VocabularyPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const savedVocab = useAppStore((s) => s.vocabulary);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const toggleFavoriteWord = useAppStore((s) => s.toggleFavoriteWord);
  const deleteVocabularyWord = useAppStore((s) => s.deleteVocabularyWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const ttsLang = 'ar-SA' as const;

  const [tab, setTab] = useState<'saved' | 'curriculum'>('saved');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [newPron, setNewPron] = useState('');
  const [newExample, setNewExample] = useState('');

  const myWords = useMemo(
    () =>
      savedVocab.filter(
        (v) =>
          !query.trim() ||
          v.word.toLowerCase().includes(query.toLowerCase()) ||
          v.translation.toLowerCase().includes(query.toLowerCase())
      ),
    [savedVocab, query]
  );

  const curriculumWords = useMemo(
    () =>
      CURRICULUM_VOCAB.filter(
        (v) =>
          !query.trim() ||
          v.word.toLowerCase().includes(query.toLowerCase()) ||
          v.translation.toLowerCase().includes(query.toLowerCase()) ||
          v.topic.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const savedIds = useMemo(() => new Set(savedVocab.map((v) => v.id)), [savedVocab]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;
    await saveVocabularyWord({
      id: `custom-ar-${Date.now()}`,
      word: newWord.trim(),
      translation: newTranslation.trim(),
      targetLanguage: 'ar',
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
      <PageHead
        eyebrow={
          isAr
            ? `${myWords.length} كلمة عربية محفوظة · ${curriculumWords.length} من المنهج`
            : `${myWords.length} saved Arabic words · ${curriculumWords.length} in curriculum`
        }
        title={copy.nav.vocabulary}
        actions={
          <Button type="button" variant="primary" size="sm" onClick={() => setShowAdd((v) => !v)}>
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة كلمة' : 'Add Word'}</span>
          </Button>
        }
      />

      {showAdd && (
        <Panel title={isAr ? 'إضافة كلمة عربية جديدة' : 'Add a custom Arabic word'}>
          <form onSubmit={handleAdd} className="grid sm:grid-cols-2 gap-3.5">
            <Input
              type="text"
              required
              dir="rtl"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder={isAr ? 'الكلمة العربية' : 'Arabic word (e.g. مَكْتَبَةٌ)'}
              className="font-arabic"
            />
            <Input
              type="text"
              required
              value={newTranslation}
              onChange={(e) => setNewTranslation(e.target.value)}
              placeholder={isAr ? 'المعنى' : 'Meaning'}
            />
            <Input
              type="text"
              value={newPron}
              onChange={(e) => setNewPron(e.target.value)}
              placeholder={isAr ? 'النطق (اختياري)' : 'Transliteration (optional)'}
            />
            <Input
              type="text"
              dir="rtl"
              value={newExample}
              onChange={(e) => setNewExample(e.target.value)}
              placeholder={isAr ? 'جملة مثال (اختياري)' : 'Arabic example sentence (optional)'}
              className="font-arabic"
            />
            <div className="sm:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                {copy.common.cancel}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {copy.common.save}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {/* Search + Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg
          label={isAr ? 'تصفية المفردات' : 'Vocabulary view'}
          value={tab}
          onValueChange={(val) => setTab(val as 'saved' | 'curriculum')}
          options={[
            { value: 'saved', label: isAr ? `كلماتك المحفوظة (${myWords.length})` : `My Deck (${myWords.length})` },
            { value: 'curriculum', label: isAr ? `معجم المنهج (${curriculumWords.length})` : `Curriculum Lexicon (${curriculumWords.length})` },
          ]}
        />

        <div className="w-full sm:w-64">
          <InsSearch
            icon={<Search className="w-4 h-4" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? 'ابحث في الكلمات…' : 'Search Arabic words…'}
          />
        </div>
      </div>

      {/* Word List */}
      {tab === 'saved' ? (
        myWords.length === 0 ? (
          <Panel>
            <Empty
              icon={<BookOpen className="w-6 h-6" />}
              title={isAr ? 'لم تحفظ كلمات بعد' : 'No saved words yet'}
              hint={
                isAr
                  ? 'يمكنك حفظ كلمات من معجم المنهج أو الضغط على أي كلمة عربية داخل الدروس.'
                  : 'Add Arabic words from the Curriculum Lexicon or click any word inside lessons and reading passages.'
              }
            >
              <Button type="button" variant="primary" size="sm" onClick={() => setTab('curriculum')}>
                {isAr ? 'تصفح معجم المنهج' : 'Browse Curriculum Lexicon'}
              </Button>
            </Empty>
          </Panel>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myWords.map((v) => (
              <Card key={v.id} hoverable className="p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span dir="rtl" className="text-xl font-bold text-[var(--ink)] font-arabic">
                      {v.word}
                    </span>
                    <div className="flex items-center gap-1">
                      <AudioButton text={v.word} lang={ttsLang} />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={() => toggleFavoriteWord(v.id)}
                        aria-label="Favorite word"
                      >
                        <Star className={`w-3.5 h-3.5 ${v.favorite ? 'fill-[var(--warning)] text-[var(--warning)]' : ''}`} />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone={v.status === 'mastered' ? 'ok' : v.status === 'learning' ? 'info' : 'mute'}>
                      {v.status ?? 'new'}
                    </Badge>
                    <Badge tone="mute">{v.topic}</Badge>
                    {v.ipa && <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">{v.ipa}</span>}
                  </div>
                  {v.exampleSentence && (
                    <p dir="rtl" className="mt-2.5 text-sm font-arabic text-[var(--ink-secondary)]">
                      {v.exampleSentence}
                    </p>
                  )}
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex justify-end">
                  <Button
                    type="button"
                    variant="ghost-danger"
                    size="sm"
                    onClick={() => deleteVocabularyWord(v.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{copy.common.delete}</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {curriculumWords.map((v) => {
            const isSaved = savedIds.has(v.id);
            return (
              <Card key={v.id} hoverable className="p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span dir="rtl" className="text-xl font-bold text-[var(--ink)] font-arabic">
                      {v.word}
                    </span>
                    <AudioButton text={v.word} lang={ttsLang} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone="brand">{v.level}</Badge>
                    <Badge tone="mute">{v.topic}</Badge>
                    {v.pronunciation && <span className="text-[11px] text-[var(--ink-muted)] font-mono-data">{v.pronunciation}</span>}
                  </div>
                  <p dir="rtl" className="mt-2.5 text-sm font-arabic text-[var(--ink-secondary)]">
                    {v.exampleSentence}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={isSaved ? 'ghost-success' : 'secondary'}
                  size="sm"
                  full
                  disabled={isSaved}
                  onClick={() => saveVocabularyWord(v)}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isSaved ? copy.common.saved : copy.common.save}</span>
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
