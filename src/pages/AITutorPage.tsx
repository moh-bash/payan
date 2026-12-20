import React, { useState } from 'react';
import { AlertCircle, Flag, Settings, Sparkles } from 'lucide-react';
import { callAIProvider, extractJsonFromText } from '../lib/ai/adapters';
import {
  AIGrammarResponseSchema,
  AIVocabSetSchema,
  AIWritingFeedbackSchema,
  type AIGrammarResponse,
  type AIVocabSet,
  type AIWritingFeedback,
} from '../lib/validation/schemas';
import { getSavedAIApiKey, useAppStore } from '../stores/useAppStore';

export const AITutorPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const navigate = useAppStore((s) => s.navigate);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const saveAIItem = useAppStore((s) => s.saveAIItem);
  const flagAIItem = useAppStore((s) => s.flagAIItem);
  const aiContent = useAppStore((s) => s.aiContent);
  const pushToast = useAppStore((s) => s.pushToast);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const targetLangName = direction === 'en-to-ar' ? 'Modern Standard Arabic (fully vocalized with accurate diacritics/tashkeel)' : 'contemporary English';
  const nativeLangName = direction === 'en-to-ar' ? 'English' : 'Arabic';

  const [tool, setTool] = useState<'vocab' | 'grammar' | 'writing'>('vocab');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [vocabResult, setVocabResult] = useState<AIVocabSet | null>(null);
  const [grammarResult, setGrammarResult] = useState<AIGrammarResponse | null>(null);
  const [writingResult, setWritingResult] = useState<AIWritingFeedback | null>(null);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);

  const hasKey = Boolean(getSavedAIApiKey(aiConfig.persistLocally).trim());
  const ready = aiConfig.enabled && hasKey;

  const runGenerator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setVocabResult(null);
    setGrammarResult(null);
    setWritingResult(null);

    let systemPrompt = '';
    if (tool === 'vocab') {
      systemPrompt = `You are a bilingual language curriculum designer. Return ONLY strict JSON matching {"title":"string","topic":"string","words":[{"word":"string","translation":"string","pronunciation":"string","partOfSpeech":"string","exampleSentence":"string","exampleTranslation":"string"}]}. Generate 6 accurate ${targetLangName} words about the topic with ${nativeLangName} translations.`;
    } else if (tool === 'grammar') {
      systemPrompt = `You are an expert ${targetLangName} grammar teacher explaining in ${nativeLangName}. Return ONLY strict JSON matching {"summary":"string","rule":"string","examples":[{"target":"string","translation":"string","note":"string"}],"commonMistakes":["string"],"practiceQuestion":{"prompt":"string","answer":"string"}}.`;
    } else {
      systemPrompt = `You are a supportive writing tutor for ${targetLangName}. Review the learner's text and explain corrections in ${nativeLangName}. Return ONLY strict JSON matching {"correctedVersion":"string","overallComment":"string","mistakes":[{"original":"string","correction":"string","explanation":"string"}],"betterExpressions":["string"],"vocabularySuggestions":["string"]}.`;
    }

    const res = await callAIProvider(
      aiConfig,
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input.trim() },
      ],
      { jsonMode: true }
    );

    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    try {
      const parsedJson = extractJsonFromText(res.text);
      const id = `ai-${Date.now()}`;
      if (tool === 'vocab') {
        const valid = AIVocabSetSchema.parse(parsedJson);
        setVocabResult(valid);
        await saveAIItem({ id, createdAt: new Date().toISOString(), kind: 'vocabulary', direction, title: valid.title, payload: valid });
      } else if (tool === 'grammar') {
        const valid = AIGrammarResponseSchema.parse(parsedJson);
        setGrammarResult(valid);
        await saveAIItem({ id, createdAt: new Date().toISOString(), kind: 'grammar', direction, title: input.trim().slice(0, 48), payload: valid });
      } else {
        const valid = AIWritingFeedbackSchema.parse(parsedJson);
        setWritingResult(valid);
        await saveAIItem({ id, createdAt: new Date().toISOString(), kind: 'writing', direction, title: input.trim().slice(0, 48), payload: valid });
      }
      setLastSavedId(id);
    } catch {
      setError(
        isAr
          ? 'لم يطابق رد النموذج البنية المطلوبة. جرّب صياغة أبسط أو نموذجاً آخر.'
          : 'The AI response did not match the expected educational JSON schema. Try again or choose another model.'
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {isAr ? 'ميزة اختيارية بمفتاحك الخاص (BYOK) — المنصة تعمل بالكامل بدونها' : 'Optional BYOK integration — the entire platform works offline without it'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            {isAr ? 'المساعد الذكي' : 'AI Tutor Studio'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{isAr ? 'إعدادات الذكاء الاصطناعي' : 'AI Settings'}</span>
        </button>
      </div>

      {!ready && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[var(--warning)] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                {isAr ? 'الذكاء الاصطناعي غير مفعّل حالياً' : 'AI provider not configured'}
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)] leading-relaxed">
                {isAr
                  ? 'يمكنك إضافة مفتاح Gemini API أو مزود متوافق مع OpenAI في الإعدادات. تبقى المفاتيح في جلسة المتصفح فقط افتراضياً.'
                  : 'Add your own Google Gemini or OpenAI-compatible API key in Settings. Keys stay in session storage by default and are never embedded in the app.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAr ? 'تهيئة المزود' : 'Configure Provider'}
          </button>
        </div>
      )}

      <div className="inline-flex p-1 rounded-lg bg-[var(--surface-subtle)]">
        {([
          { id: 'vocab' as const, label: isAr ? 'توليد مفردات' : 'Vocabulary Generator' },
          { id: 'grammar' as const, label: isAr ? 'مساعد القواعد' : 'Grammar Assistant' },
          { id: 'writing' as const, label: isAr ? 'تصحيح الكتابة' : 'Writing Coach' },
        ]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => { setTool(t.id); setError(null); }}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              tool === t.id ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={runGenerator} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
        <label className="block text-xs font-medium text-[var(--ink-secondary)]">
          {tool === 'vocab'
            ? isAr ? 'أدخل موضوع المفردات (مثال: الطعام، المطار، التكنولوجيا)' : 'Enter a topic (e.g. Ordering food, Airport travel, Weather)'
            : tool === 'grammar'
              ? isAr ? 'اطرح سؤالاً في القواعد' : 'Ask a grammar question'
              : isAr ? 'اكتب جملة أو فقرة لمراجعتها وتصحيحها' : 'Paste a sentence or short paragraph for feedback'}
        </label>
        <textarea
          rows={tool === 'writing' ? 4 : 2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            tool === 'vocab'
              ? isAr ? 'مثال: مفردات المطعم' : 'e.g. Food and cooking'
              : tool === 'grammar'
                ? isAr ? 'مثال: متى نستخدم present perfect؟' : 'e.g. When do Arabic nouns take tāʾ marbūṭa?'
                : isAr ? 'اكتب نصك هنا…' : 'Write your sentence here…'
          }
          className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
        />
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] text-[var(--ink-muted)]">
            {isAr ? 'محتوى الذكاء الاصطناعي يحتاج مراجعة بشرية وليس بديلاً عن المنهج الموثق.' : 'AI outputs are validated with Zod, but always verify accuracy alongside verified lessons.'}
          </span>
          <button
            type="submit"
            disabled={!ready || loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loading ? (isAr ? 'جاري التوليد…' : 'Generating…') : (isAr ? 'توليد' : 'Generate')}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg bg-[var(--danger-soft)] p-4 text-xs text-[var(--danger)]">{error}</div>
      )}

      {/* Results */}
      {vocabResult && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] text-[var(--warning)]">{isAr ? 'محتوى مولّد بالذكاء الاصطناعي' : 'AI-generated — verify accuracy'}</p>
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">{vocabResult.title}</h2>
            </div>
            {lastSavedId && (
              <button
                type="button"
                onClick={async () => {
                  await flagAIItem(lastSavedId, 'Flagged by learner for review');
                  pushToast(isAr ? 'تم تسجيل الملاحظة محلياً.' : 'Issue flagged locally.', 'info');
                }}
                className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isAr ? 'إبلاغ عن خطأ' : 'Flag issue'}</span>
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {vocabResult.words.map((w, i) => (
              <div key={i} className="rounded-lg border border-[var(--border)] bg-[var(--canvas)] p-3.5 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[var(--ink)]">{w.word}</span>
                  <span className="text-xs text-[var(--sky)]">{w.translation}</span>
                </div>
                {w.pronunciation && <p className="text-xs font-mono-data text-[var(--ink-muted)]">{w.pronunciation}</p>}
                {w.exampleSentence && <p className="text-xs text-[var(--ink-secondary)] pt-1">{w.exampleSentence}</p>}
                <button
                  type="button"
                  onClick={() =>
                    saveVocabularyWord({
                      id: `ai-w-${Date.now()}-${i}`,
                      word: w.word,
                      translation: w.translation,
                      direction,
                      pronunciation: w.pronunciation,
                      partOfSpeech: w.partOfSpeech,
                      exampleSentence: w.exampleSentence,
                      exampleTranslation: w.exampleTranslation,
                      level: profile?.currentLevel ?? 'A1',
                      topic: vocabResult.topic,
                      source: 'ai',
                    })
                  }
                  className="mt-1.5 text-[11px] font-medium text-[var(--sage)] hover:underline cursor-pointer"
                >
                  {isAr ? '+ حفظ للمراجعة' : '+ Save to deck'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {grammarResult && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <p className="text-[11px] text-[var(--warning)]">{isAr ? 'محتوى مولّد بالذكاء الاصطناعي — يُرجى التحقق' : 'AI-generated — verify accuracy'}</p>
          <p className="text-sm text-[var(--ink)] leading-relaxed">{grammarResult.summary}</p>
          <div className="rounded-lg bg-[var(--surface-warm)] p-3.5 font-mono-data text-sm text-[var(--ink)]">{grammarResult.rule}</div>
          <div className="space-y-2">
            {grammarResult.examples.map((ex, i) => (
              <p key={i} className="text-sm text-[var(--ink-secondary)]">
                <strong className="text-[var(--ink)]">{ex.target}</strong> — {ex.translation}
              </p>
            ))}
          </div>
        </div>
      )}

      {writingResult && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <p className="text-[11px] text-[var(--warning)]">{isAr ? 'مراجعة مولّدة بالذكاء الاصطناعي' : 'AI-generated feedback'}</p>
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">{isAr ? 'النسخة المصحّحة' : 'Corrected version'}</p>
            <p className="mt-1 text-base font-semibold text-[var(--sage)]">{writingResult.correctedVersion}</p>
          </div>
          <p className="text-sm text-[var(--ink-secondary)]">{writingResult.overallComment}</p>
          {writingResult.mistakes.length > 0 && (
            <div className="space-y-2">
              {writingResult.mistakes.map((m, i) => (
                <div key={i} className="text-xs rounded-lg bg-[var(--canvas)] border border-[var(--border)] p-3">
                  <span className="line-through text-[var(--danger)]">{m.original}</span> →{' '}
                  <strong className="text-[var(--sage)]">{m.correction}</strong>
                  <p className="mt-1 text-[var(--ink-secondary)]">{m.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {aiContent.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="text-sm font-semibold text-[var(--ink)] mb-2">
            {isAr ? 'السجل المحلي المحفوظ' : 'Saved AI generations'}
          </h3>
          <div className="divide-y divide-[var(--border)] text-xs">
            {aiContent.slice(0, 5).map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                <span className="text-[var(--ink)] truncate">{item.title}</span>
                <span className="text-[var(--ink-muted)] shrink-0">
                  {item.kind}{item.flaggedIssue ? ' · Flagged' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
