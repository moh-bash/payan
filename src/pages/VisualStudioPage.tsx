import React, { useMemo, useState } from 'react';
import { Button, PageHead, Panel, Seg } from '@insiyab/react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { UI_COPY } from '../config/i18n';
import { AUTHENTIC_CONVERSATIONS } from '../data/conversations/authentic';
import { getEnrichedCurriculumVocab } from '../lib/vocabulary/service';
import { useAppStore } from '../stores/useAppStore';
import type { EnrichedVocabItem } from '../types';
import { EducationalReveal } from '../components/learning/animations/MotionPrimitives';
import { HarakatExplorer } from '../components/learning/arabic-script/HarakatExplorer';
import { LetterActivities } from '../components/learning/arabic-script/LetterActivities';
import { LetterExplorer } from '../components/learning/arabic-script/LetterExplorer';
import { DialogueStage } from '../components/learning/dialogues/DialogueStage';
import { ConjugationTable } from '../components/learning/grammar/ConjugationTable';
import { GrammarComparison } from '../components/learning/grammar/GrammarComparison';
import { GrammarDiagram } from '../components/learning/grammar/GrammarDiagram';
import { PronounExplorer } from '../components/learning/grammar/PronounExplorer';
import { SentenceBuilder } from '../components/learning/grammar/SentenceBuilder';
import { VocabularyComparison } from '../components/learning/visual/VocabularyComparison';
import { VocabularyGallery } from '../components/learning/visual/VocabularyGallery';
import { VocabPresentationCard } from '../components/vocabulary/VocabPresentationCard';

type StudioTab = 'script' | 'harakat' | 'grammar' | 'visual-vocab' | 'dialogues';

export const VisualStudioPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const savedVocab = useAppStore((s) => s.vocabulary);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const toggleFavoriteWord = useAppStore((s) => s.toggleFavoriteWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];

  const [tab, setTab] = useState<StudioTab>('script');
  const [largeScreen, setLargeScreen] = useState(false);
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);
  const [inspected, setInspected] = useState<EnrichedVocabItem | null>(null);

  const curriculumVocab = useMemo(() => getEnrichedCurriculumVocab(), []);
  const savedIds = useMemo(() => new Set(savedVocab.map((v) => v.id)), [savedVocab]);

  const polysemySamples = useMemo(
    () => curriculumVocab.filter((w) => w.id === 'ar-v-5' || w.id === 'ar-v-7' || w.id === 'ar-v-6'),
    [curriculumVocab]
  );

  const activeDialogue = AUTHENTIC_CONVERSATIONS[activeDialogueIdx] ?? AUTHENTIC_CONVERSATIONS[0];

  const handleSaveDialogueTerm = (word: string, translation: string) => {
    void saveVocabularyWord({
      id: `dlg-term-${word}`,
      word,
      translation,
      targetLanguage: 'ar',
      pronunciation: '',
      partOfSpeech: 'phrase',
      exampleSentence: activeDialogue?.messages[0]?.text ?? '',
      exampleTranslation: '',
      level: activeDialogue?.level ?? 'A0',
      topic: 'Dialogues',
      source: 'curriculum',
      verified: true,
      acquisitionStage: 'saved',
    });
  };

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={
          isAr
            ? 'الحروف · الحركات · القواعد البصرية · المفردات · المحادثات'
            : 'Script · Ḥarakāt · Visual Grammar · Vocabulary · Dialogues'
        }
        title={copy.nav.studio}
        actions={
          <Button
            type="button"
            variant={largeScreen ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setLargeScreen((v) => !v)}
            aria-pressed={largeScreen}
          >
            {largeScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>
              {largeScreen
                ? isAr ? 'حجم عادي' : 'Standard view'
                : isAr ? 'عرض مكبّر' : 'Large text'}
            </span>
          </Button>
        }
      />

      <div className="overflow-x-auto pb-0.5">
        <Seg
          label={isAr ? 'أقسام المختبر البصري' : 'Visual lab sections'}
          value={tab}
          onValueChange={(v) => setTab(v as StudioTab)}
          options={[
            { value: 'script', label: isAr ? 'الحروف والوصل' : 'Alphabet' },
            { value: 'harakat', label: isAr ? 'الحركات والمدود' : 'Ḥarakāt' },
            { value: 'grammar', label: isAr ? 'القواعد البصرية' : 'Visual Grammar' },
            { value: 'visual-vocab', label: isAr ? 'معرض المفردات' : 'Vocabulary' },
            { value: 'dialogues', label: isAr ? 'مسرح المحادثات' : 'Dialogues' },
          ]}
        />
      </div>

      <EducationalReveal key={tab}>
        {tab === 'script' && (
          <div className="space-y-6">
            <LetterExplorer uiLang={uiLang} largeScreen={largeScreen} />
            <LetterActivities uiLang={uiLang} />
          </div>
        )}

        {tab === 'harakat' && <HarakatExplorer uiLang={uiLang} largeScreen={largeScreen} />}

        {tab === 'grammar' && (
          <div className="space-y-6">
            <Panel title={isAr ? 'تركيب الجملة العربية (الاسمية والفعلية)' : 'Sentence structure (Nominal & Verbal)'}>
              <GrammarDiagram uiLang={uiLang} largeScreen={largeScreen} />
            </Panel>

            <Panel title={isAr ? 'الضمائر المنفصلة الاثنا عشر' : 'All 12 Arabic personal pronouns'}>
              <PronounExplorer uiLang={uiLang} largeScreen={largeScreen} />
            </Panel>

            <Panel title={isAr ? 'تصريف الأفعال القياسية' : 'Verified verb conjugation explorer'}>
              <ConjugationTable uiLang={uiLang} largeScreen={largeScreen} />
            </Panel>

            <Panel title={isAr ? 'التذكير والتأنيث والمثنى والجمع' : 'Gender, dual, plural & agreement'}>
              <GrammarComparison uiLang={uiLang} largeScreen={largeScreen} />
            </Panel>

            <Panel title={isAr ? 'نشاط بناء الجملة' : 'Interactive sentence builder'}>
              <SentenceBuilder uiLang={uiLang} />
            </Panel>
          </div>
        )}

        {tab === 'visual-vocab' && (
          <div className="space-y-6">
            <VocabularyComparison
              items={polysemySamples}
              title={isAr ? 'مقارنة المعاني المتعددة والجذور' : 'Multiple senses & root comparison'}
              uiLang={uiLang}
            />
            <VocabularyGallery
              items={curriculumVocab}
              savedIds={savedIds}
              uiLang={uiLang}
              largeScreen={largeScreen}
              onSave={(item) => void saveVocabularyWord(item)}
              onInspect={(item) => setInspected(item)}
            />
          </div>
        )}

        {tab === 'dialogues' && activeDialogue && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {AUTHENTIC_CONVERSATIONS.map((d, idx) => (
                <Button
                  key={d.id}
                  type="button"
                  size="sm"
                  variant={idx === activeDialogueIdx ? 'primary' : 'secondary'}
                  onClick={() => setActiveDialogueIdx(idx)}
                >
                  {d.level} · {d.title[uiLang] || d.title.en}
                </Button>
              ))}
            </div>
            <DialogueStage
              dialogue={activeDialogue}
              uiLang={uiLang}
              largeScreen={largeScreen}
              onSaveTerm={handleSaveDialogueTerm}
            />
          </div>
        )}
      </EducationalReveal>

      {inspected && (
        <VocabPresentationCard
          item={inspected}
          uiLang={uiLang}
          isSaved={savedIds.has(inspected.id)}
          onSave={(item) => void saveVocabularyWord(item)}
          onToggleFavorite={(id) => void toggleFavoriteWord(id)}
          onClose={() => setInspected(null)}
        />
      )}
    </div>
  );
};
