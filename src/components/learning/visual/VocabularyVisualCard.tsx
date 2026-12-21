import React from 'react';
import { Badge, Button, Card } from '@insiyab/react';
import { Bookmark, Sparkles } from 'lucide-react';
import { UI_COPY } from '../../../config/i18n';
import { getVocabTranslation } from '../../../lib/vocabulary/service';
import type { EnrichedVocabItem, UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';
import { ContextualExample } from './ContextualExample';
import { VocabularyImage } from './VocabularyImage';

interface VocabularyVisualCardProps {
  item: EnrichedVocabItem;
  uiLang: UILanguage;
  isSaved: boolean;
  largeScreen?: boolean;
  showImage?: boolean;
  onSave?: (item: EnrichedVocabItem) => void;
  onInspect?: (item: EnrichedVocabItem) => void;
}

export const VocabularyVisualCard: React.FC<VocabularyVisualCardProps> = ({
  item,
  uiLang,
  isSaved,
  largeScreen = false,
  showImage = true,
  onSave,
  onInspect,
}) => {
  const copy = UI_COPY[uiLang];
  const isAr = uiLang === 'ar';
  const gloss = getVocabTranslation(item, uiLang);

  return (
    <Card hoverable className="p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {showImage && <VocabularyImage item={item} uiLang={uiLang} className="h-24 rounded-2xl" />}

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onInspect?.(item)}
              className="text-start cursor-pointer group"
            >
              <p dir="rtl" className={`font-arabic font-bold text-[var(--ink)] group-hover:text-[var(--brand)] transition-colors ${largeScreen ? 'text-4xl' : 'text-2xl'}`}>
                {item.word}
              </p>
            </button>
            <p className={`font-semibold text-[var(--sky)] ${largeScreen ? 'text-lg' : 'text-sm'}`}>{gloss}</p>
            {item.pronunciation && (
              <p className="text-[11px] font-mono-data text-[var(--ink-muted)]">{item.pronunciation}</p>
            )}
          </div>
          <WordPronunciationButton text={item.word} uiLang={uiLang} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge tone="brand">{item.level}</Badge>
          <Badge tone="mute">{item.topic}</Badge>
          {item.source === 'ai' && (
            <Badge tone="warn">
              <Sparkles className="w-3 h-3 inline me-1" />
              AI
            </Badge>
          )}
          {item.senses.length > 1 && (
            <Badge tone="info">{item.senses.length} {isAr ? 'معانٍ' : 'senses'}</Badge>
          )}
        </div>

        {item.exampleSentence && (
          <ContextualExample
            sentence={item.exampleSentence}
            translation={item.exampleTranslation}
            uiLang={uiLang}
          />
        )}
      </div>

      <div className="flex gap-2">
        {onInspect && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onInspect(item)}>
            {isAr ? 'التفاصيل' : 'Details'}
          </Button>
        )}
        {onSave && (
          <Button
            type="button"
            variant={isSaved ? 'ghost-success' : 'secondary'}
            size="sm"
            full
            disabled={isSaved}
            onClick={() => onSave(item)}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isSaved ? copy.common.saved : copy.common.save}</span>
          </Button>
        )}
      </div>
    </Card>
  );
};
