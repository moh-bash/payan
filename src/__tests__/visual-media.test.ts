import { describe, expect, it } from 'vitest';
import { UI_COPY } from '../config/i18n';
import { AUTHENTIC_CONVERSATIONS } from '../data/conversations/authentic';
import { ARABIC_ALPHABET } from '../data/curricula/arabic/alphabet';
import {
  AGREEMENT_COMPARISONS,
  ARABIC_PRONOUNS,
  SENTENCE_STRUCTURES,
  VERB_CONJUGATIONS,
} from '../data/visual/grammarData';
import {
  canConnectLeft,
  getLetterFormationSteps,
  getLetterJoiningForms,
  HARAKAT_CONTRASTS,
  HARAKAT_GUIDE,
  joinArabicLetters,
  NON_CONNECTING_LETTERS,
  SIMILAR_LETTER_GROUPS,
  WORD_BUILD_CHALLENGES,
} from '../data/visual/scriptData';
import { VOCAB_METADATA_OVERLAY } from '../data/vocabulary/metadata';
import { getAudioSupportStatus } from '../lib/audio/tts';

describe('Phase 5 — Arabic script, joining rules, and harakat data', () => {
  it('contains all 28 Arabic letters with isolated, initial, medial, and final shapes', () => {
    expect(ARABIC_ALPHABET.length).toBe(28);
    for (const card of ARABIC_ALPHABET) {
      expect(card.isolated.length).toBeGreaterThan(0);
      expect(card.initial.length).toBeGreaterThan(0);
      expect(card.medial.length).toBeGreaterThan(0);
      expect(card.final.length).toBeGreaterThan(0);
      expect(card.exampleWord.length).toBeGreaterThan(0);
    }
  });

  it('correctly enforces left-joining rules for the 6 non-connecting letters', () => {
    expect([...NON_CONNECTING_LETTERS]).toEqual(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);
    for (const nc of NON_CONNECTING_LETTERS) {
      expect(canConnectLeft(nc)).toBe(false);
      const forms = getLetterJoiningForms(nc);
      expect(forms.connectsLeft).toBe(false);
      expect(forms.initial.endsWith('ـ')).toBe(false);
    }
    expect(canConnectLeft('ب')).toBe(true);
    expect(canConnectLeft('ك')).toBe(true);
    expect(joinArabicLetters(['ب', 'ي', 'ت'])).toBe('بيت');
  });

  it('includes short vowels, sukun, shadda, tanween, long vowels, and minimal-pair contrasts', () => {
    const ids = new Set(HARAKAT_GUIDE.map((h) => h.id));
    for (const required of ['fatha', 'kasra', 'damma', 'sukun', 'shadda', 'tanween-fath', 'tanween-kasr', 'tanween-damm', 'long-alif', 'long-waw', 'long-ya']) {
      expect(ids.has(required)).toBe(true);
    }
    expect(HARAKAT_CONTRASTS.length).toBeGreaterThanOrEqual(3);
    expect(SIMILAR_LETTER_GROUPS.length).toBeGreaterThanOrEqual(5);
    expect(WORD_BUILD_CHALLENGES.length).toBeGreaterThanOrEqual(5);

    const alifSteps = getLetterFormationSteps('ا');
    expect(alifSteps.direction).toBe('rtl');
    expect(alifSteps.steps.some((s) => s.en.toLowerCase().includes('never'))).toBe(true);
  });
});

describe('Phase 5 — Visual grammar data (pronouns, conjugations, sentence roles, agreement)', () => {
  it('defines all 12 standard independent Arabic personal pronouns', () => {
    expect(ARABIC_PRONOUNS.length).toBe(12);
    const expectedIds = ['ana', 'nahnu', 'anta', 'anti', 'antuma', 'antum', 'antunna', 'huwa', 'hiya', 'huma', 'hum', 'hunna'];
    expect(ARABIC_PRONOUNS.map((p) => p.id)).toEqual(expectedIds);
    for (const p of ARABIC_PRONOUNS) {
      expect(p.arabic.length).toBeGreaterThan(0);
      expect(p.exampleSentence.length).toBeGreaterThan(0);
    }
  });

  it('provides verified conjugations across past, present, future, and 2nd-person imperative only', () => {
    expect(VERB_CONJUGATIONS.length).toBeGreaterThanOrEqual(3);
    for (const verb of VERB_CONJUGATIONS) {
      expect(Object.keys(verb.tenses.past).length).toBe(12);
      expect(Object.keys(verb.tenses.present).length).toBe(12);
      expect(Object.keys(verb.tenses.future).length).toBe(12);
      expect(Object.keys(verb.tenses.imperative)).toEqual(['anta', 'anti', 'antuma', 'antum', 'antunna']);
    }
    const kataba = VERB_CONJUGATIONS.find((v) => v.id === 'v-kataba')!;
    expect(kataba.tenses.past.ana).toBe('كَتَبْتُ');
    expect(kataba.tenses.present.huwa).toBe('يَكْتُبُ');
    expect(kataba.tenses.future.nahnu).toBe('سَنَكْتُبُ');
    expect(kataba.tenses.imperative.anta).toBe('اُكْتُبْ');
  });

  it('includes nominal and verbal sentence structures and gender/number agreement comparisons', () => {
    expect(SENTENCE_STRUCTURES.some((s) => s.kind === 'nominal')).toBe(true);
    expect(SENTENCE_STRUCTURES.some((s) => s.kind === 'verbal')).toBe(true);
    for (const s of SENTENCE_STRUCTURES) {
      expect(s.segments.length).toBeGreaterThanOrEqual(2);
    }
    expect(AGREEMENT_COMPARISONS.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Phase 5 — Audio status, safe media, dialogues, and localization', () => {
  it('reports honest TTS capability without claiming speech recognition is enabled', () => {
    const status = getAudioSupportStatus();
    expect(typeof status.supported).toBe('boolean');
    expect(typeof status.hasArabicVoice).toBe('boolean');
    expect(status.speechRecognitionNote).toBe('unavailable-in-phase-5');
  });

  it('never embeds fake external image URLs in vocabulary metadata', () => {
    for (const meta of Object.values(VOCAB_METADATA_OVERLAY)) {
      if (meta.imageMeta) {
        expect(meta.imageMeta.source ?? '').not.toMatch(/example\.com|placeholder/i);
      }
    }
  });

  it('has valid speaker dialogues and localized Visual Lab nav labels across EN/FR/ES/AR', () => {
    expect(AUTHENTIC_CONVERSATIONS.length).toBeGreaterThan(0);
    for (const dlg of AUTHENTIC_CONVERSATIONS) {
      expect(dlg.messages.length).toBeGreaterThanOrEqual(2);
    }
    for (const lang of ['en', 'fr', 'es', 'ar'] as const) {
      expect(UI_COPY[lang].nav.studio.length).toBeGreaterThan(0);
    }
  });
});
