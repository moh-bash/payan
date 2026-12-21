import React, { useMemo, useState } from 'react';
import { Button } from '@insiyab/react';
import type { EnrichedVocabItem, UILanguage } from '../../../types';
import { VocabularyVisualCard } from './VocabularyVisualCard';

interface VocabularyGalleryProps {
  items: EnrichedVocabItem[];
  savedIds: Set<string>;
  uiLang: UILanguage;
  largeScreen?: boolean;
  onSave?: (item: EnrichedVocabItem) => void;
  onInspect?: (item: EnrichedVocabItem) => void;
}

export const VocabularyGallery: React.FC<VocabularyGalleryProps> = ({
  items,
  savedIds,
  uiLang,
  largeScreen = false,
  onSave,
  onInspect,
}) => {
  const [topic, setTopic] = useState<string>('ALL');
  const topics = useMemo(
    () => Array.from(new Set(items.map((w) => w.topic))).slice(0, 10),
    [items]
  );

  const visible = useMemo(
    () => (topic === 'ALL' ? items : items.filter((w) => w.topic === topic)).slice(0, 18),
    [items, topic]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={topic === 'ALL' ? 'primary' : 'secondary'}
          onClick={() => setTopic('ALL')}
        >
          {uiLang === 'ar' ? 'الكل' : 'All'}
        </Button>
        {topics.map((t) => (
          <Button
            key={t}
            type="button"
            size="sm"
            variant={topic === t ? 'primary' : 'secondary'}
            onClick={() => setTopic(t)}
          >
            {t}
          </Button>
        ))}
      </div>

      <div className={`grid gap-4 ${largeScreen ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {visible.map((item) => (
          <VocabularyVisualCard
            key={item.id}
            item={item}
            uiLang={uiLang}
            isSaved={savedIds.has(item.id)}
            largeScreen={largeScreen}
            onSave={onSave}
            onInspect={onInspect}
          />
        ))}
      </div>
    </div>
  );
};
