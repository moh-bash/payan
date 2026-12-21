import React from 'react';
import { resolveLocalizedText } from '../../../config/i18n';
import type { EnrichedVocabItem, UILanguage } from '../../../types';
import { EditorialImage } from '../../illustrations/EditorialImage';

const TOPIC_TO_SCENE: Record<string, string> = {
  Greetings: 'greeting',
  Family: 'family',
  People: 'family',
  Housing: 'housing',
  Objects: 'study',
  'Daily Life': 'daily-life',
  Food: 'food',
  School: 'school',
  Education: 'study',
  Travel: 'travel',
  Places: 'travel',
  Shopping: 'shopping',
  Work: 'work',
  Health: 'health',
  Weather: 'weather',
};

interface VocabularyImageProps {
  item: EnrichedVocabItem;
  uiLang: UILanguage;
  className?: string;
}

/**
 * Safe contextual visual wrapper for vocabulary entries.
 * Only renders real attribution/media metadata and falls back gracefully to local SVG topic art.
 * Never fabricates external image URLs.
 */
export const VocabularyImage: React.FC<VocabularyImageProps> = ({
  item,
  uiLang,
  className = 'h-28 rounded-2xl',
}) => {
  const sceneKey = item.imageMeta?.assetKey ?? TOPIC_TO_SCENE[item.topic] ?? 'study';
  const alt = item.imageMeta?.alt
    ? resolveLocalizedText(item.imageMeta.alt, uiLang)
    : `${item.word} — ${item.topic}`;

  return (
    <div className="space-y-1">
      <EditorialImage
        alt={alt}
        fallbackScene={sceneKey}
        fallbackLabel={item.topic}
        className={className}
      />
      {(item.imageMeta?.attribution || item.imageMeta?.license) && (
        <p className="text-[10px] text-[var(--ink-muted)] truncate">
          {[item.imageMeta.attribution, item.imageMeta.license].filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
};
