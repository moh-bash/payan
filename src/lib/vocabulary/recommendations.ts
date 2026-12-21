import { CURRICULUM_VOCAB } from '../../data/vocabulary/lexicon';
import { VOCAB_TOPIC_COLLECTIONS } from '../../data/vocabulary/metadata';
import type { LevelCode, VocabItem, VocabRecommendation } from '../../types';
import { enrichVocabItem } from './service';

const LEVEL_ORDER: Record<LevelCode, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

/**
 * Deterministic, offline-first smart vocabulary recommendations.
 * Never depends on AI or backend calls.
 */
export function getVocabRecommendations(
  savedVocab: VocabItem[],
  currentLevel: LevelCode = 'A0',
  now: Date = new Date()
): VocabRecommendation[] {
  const recs: VocabRecommendation[] = [];
  const enriched = savedVocab.map((v) => enrichVocabItem(v, now));

  const difficult = enriched.filter((v) => v.isDifficult);
  if (difficult.length > 0) {
    recs.push({
      id: 'rec-difficult',
      kind: 'difficult-words',
      priority: 100,
      title: {
        en: `Reinforce ${difficult.length} tricky word${difficult.length === 1 ? '' : 's'}`,
        ar: `تقوية ${difficult.length} ${difficult.length === 1 ? 'كلمة تحتاج تركيزاً' : 'كلمات تحتاج تركيزاً'}`,
        fr: `Renforcer ${difficult.length} mot${difficult.length === 1 ? '' : 's'} difficile${difficult.length === 1 ? '' : 's'}`,
        es: `Reforzar ${difficult.length} palabra${difficult.length === 1 ? '' : 's'} difícil${difficult.length === 1 ? '' : 'es'}`,
      },
      reason: {
        en: 'These words had repeated misses or are long overdue for recall.',
        ar: 'هذه الكلمات تكررت فيها الأخطاء أو تأخرت مراجعتها.',
        fr: 'Ces mots ont eu des erreurs répétées ou sont très en retard.',
        es: 'Estas palabras tuvieron fallos repetidos o están muy atrasadas.',
      },
      vocabIds: difficult.slice(0, 8).map((v) => v.id),
      actionRoute: 'review',
    });
  }

  const due = enriched.filter((v) => v.isDue && !v.isDifficult);
  if (due.length > 0) {
    recs.push({
      id: 'rec-due',
      kind: 'due-review',
      priority: 90,
      title: {
        en: `${due.length} word${due.length === 1 ? '' : 's'} ready for review`,
        ar: `${due.length} ${due.length === 1 ? 'كلمة جاهزة للمراجعة' : 'كلمات جاهزة للمراجعة'}`,
        fr: `${due.length} mot${due.length === 1 ? '' : 's'} prêt${due.length === 1 ? '' : 's'} à réviser`,
        es: `${due.length} palabra${due.length === 1 ? '' : 's'} lista${due.length === 1 ? '' : 's'} para repasar`,
      },
      reason: {
        en: 'Reviewing right as memory fades locks words into long-term recall.',
        ar: 'المراجعة في الموعد المناسب ترسخ الكلمات في الذاكرة طويلة المدى.',
        fr: 'Réviser au bon moment consolide la mémoire à long terme.',
        es: 'Repasar a tiempo consolida la memoria a largo plazo.',
      },
      vocabIds: due.slice(0, 15).map((v) => v.id),
      actionRoute: 'review',
    });
  }

  // Recommend a sentence-practice set when learner has reviewed words individually with examples
  const sentenceReady = enriched.filter(
    (v) =>
      (v.knowledgeStage === 'learning' || v.knowledgeStage === 'in-review') &&
      Boolean(v.exampleSentence)
  );
  if (sentenceReady.length >= 3) {
    recs.push({
      id: 'rec-sentence',
      kind: 'sentence-ready',
      priority: 75,
      title: {
        en: 'Move words into full sentences',
        ar: 'استخدم كلماتك داخل جمل كاملة',
        fr: 'Utilisez vos mots en phrases complètes',
        es: 'Usa tus palabras en frases completas',
      },
      reason: {
        en: `You have ${sentenceReady.length} active words with examples ready for sentence-building practice.`,
        ar: `لديك ${sentenceReady.length} كلمة نشطة مع أمثلة جاهزة لتمرين تركيب الجمل.`,
        fr: `Vous avez ${sentenceReady.length} mots actifs prêts pour l'entraînement en contexte.`,
        es: `Tienes ${sentenceReady.length} palabras activas listas para practicar en contexto.`,
      },
      vocabIds: sentenceReady.slice(0, 6).map((v) => v.id),
      actionRoute: 'vocabulary',
    });
  }

  // Suggest next high-value topic collection near the learner's CEFR level
  const savedIds = new Set(savedVocab.map((v) => v.id));
  const learnerRank = LEVEL_ORDER[currentLevel] ?? 0;

  const candidateCollection = VOCAB_TOPIC_COLLECTIONS.map((col) => {
    const minRank = LEVEL_ORDER[col.levelRange.min] ?? 0;
    const maxRank = LEVEL_ORDER[col.levelRange.max] ?? 3;
    const topicSet = new Set(col.sourceTopics);
    const words = CURRICULUM_VOCAB.filter((w) => topicSet.has(w.topic));
    const unsaved = words.filter((w) => !savedIds.has(w.id));
    const distance = minRank <= learnerRank && learnerRank <= maxRank ? 0 : Math.abs(minRank - learnerRank);
    return { col, words, unsaved, distance };
  })
    .filter((entry) => entry.unsaved.length > 0)
    .sort((a, b) => a.distance - b.distance || b.unsaved.length - a.unsaved.length)[0];

  if (candidateCollection) {
    recs.push({
      id: `rec-topic-${candidateCollection.col.id}`,
      kind: 'topic-cluster',
      priority: 60,
      title: {
        en: `Explore: ${candidateCollection.col.title.en}`,
        ar: `استكشف مجموعة: ${candidateCollection.col.title.ar}`,
        fr: `Explorer : ${candidateCollection.col.title.fr ?? candidateCollection.col.title.en}`,
        es: `Explora: ${candidateCollection.col.title.es ?? candidateCollection.col.title.en}`,
      },
      reason: {
        en: `${candidateCollection.unsaved.length} new ${currentLevel}-friendly words for real-world scenarios.`,
        ar: `${candidateCollection.unsaved.length} كلمة جديدة مناسبة لمواقف الحياة اليومية.`,
        fr: `${candidateCollection.unsaved.length} nouveaux mots utiles en situation réelle.`,
        es: `${candidateCollection.unsaved.length} palabras nuevas útiles para situaciones reales.`,
      },
      vocabIds: candidateCollection.unsaved.slice(0, 6).map((w) => w.id),
      collectionId: candidateCollection.col.id,
      actionRoute: 'vocabulary',
    });
  }

  return recs.sort((a, b) => b.priority - a.priority);
}
