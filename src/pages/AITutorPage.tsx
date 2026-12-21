import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Field, List, ListItem, PageHead, Panel, Seg, Textarea } from '@insiyab/react';
import { AlertCircle, Flag, Settings, Sparkles } from 'lucide-react';
import { callAIProvider, checkServerGeminiStatus, extractJsonFromText } from '../lib/ai/adapters';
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

  const [serverGeminiConfigured, setServerGeminiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    if (aiConfig.provider === 'gemini') {
      checkServerGeminiStatus().then((status) => {
        if (active) setServerGeminiConfigured(status.configured);
      });
    }
    return () => {
      active = false;
    };
  }, [aiConfig.provider]);

  const isGemini = aiConfig.provider === 'gemini';
  const hasKey = Boolean(getSavedAIApiKey(aiConfig.persistLocally).trim());
  const ready = aiConfig.enabled && (isGemini ? serverGeminiConfigured !== false : hasKey);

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
      <PageHead
        eyebrow={
          isGemini
            ? isAr ? 'يعمل عبر Gemini على الخادم — المنصة الأساسية تعمل أيضاً بدون إنترنت' : 'Powered by server-side Gemini — core curriculum also works offline'
            : isAr ? 'ميزة اختيارية بمفتاحك الخاص — المنصة تعمل بالكامل بدونها' : 'Optional custom provider — the entire platform works offline without it'
        }
        title={isAr ? 'المساعد الذكي' : 'AI Tutor Studio'}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={() => navigate('settings')}>
            <Settings className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعدادات الذكاء الاصطناعي' : 'AI Settings'}</span>
          </Button>
        }
      />

      {!ready && (
        <Alert tone="warn" icon={<AlertCircle className="w-5 h-5 shrink-0" />}>
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold">
                {isGemini
                  ? aiConfig.enabled
                    ? isAr ? 'مفتاح Gemini غير مهيأ على الخادم' : 'Gemini is not configured on the server'
                    : isAr ? 'الذكاء الاصطناعي معطّل حالياً' : 'AI Tutor is currently disabled'
                  : isAr ? 'الذكاء الاصطناعي غير مفعّل حالياً' : 'AI provider not configured'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed opacity-90">
                {isGemini
                  ? aiConfig.enabled
                    ? isAr
                      ? 'يمكنك ضبط GEMINI_API_KEY في لوحة Settings > Secrets لتشغيل المساعد الذكي.'
                      : 'Set GEMINI_API_KEY in Settings > Secrets to enable the server-side AI Tutor.'
                    : isAr
                      ? 'فعّل المساعد الذكي من صفحة الإعدادات لمتابعة الاستخدام.'
                      : 'Enable the AI provider in Settings to resume generating exercises and feedback.'
                  : isAr
                    ? 'يمكنك إضافة مفتاح مزود متوافق مع OpenAI في الإعدادات أو التبديل إلى Gemini المدار عبر الخادم.'
                    : 'Add your OpenAI-compatible API key in Settings, or switch back to server-managed Gemini.'}
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => navigate('settings')}
              className="whitespace-nowrap shrink-0"
            >
              {isAr ? 'تهيئة المزود' : 'Configure Provider'}
            </Button>
          </div>
        </Alert>
      )}

      <Seg
        label={isAr ? 'أدوات المساعد الذكي' : 'AI tutor tools'}
        value={tool}
        onValueChange={(val) => { setTool(val as 'vocab' | 'grammar' | 'writing'); setError(null); }}
        options={[
          { value: 'vocab', label: isAr ? 'توليد مفردات' : 'Vocabulary Generator' },
          { value: 'grammar', label: isAr ? 'مساعد القواعد' : 'Grammar Assistant' },
          { value: 'writing', label: isAr ? 'تصحيح الكتابة' : 'Writing Coach' },
        ]}
      />

      <Panel>
        <form onSubmit={runGenerator} className="space-y-4">
          <Field
            label={
              tool === 'vocab'
                ? isAr ? 'أدخل موضوع المفردات (مثال: الطعام، المطار، التكنولوجيا)' : 'Enter a topic (e.g. Ordering food, Airport travel, Weather)'
                : tool === 'grammar'
                  ? isAr ? 'اطرح سؤالاً في القواعد' : 'Ask a grammar question'
                  : isAr ? 'اكتب جملة أو فقرة لمراجعتها وتصحيحها' : 'Paste a sentence or short paragraph for feedback'
            }
            hint={isAr ? 'محتوى الذكاء الاصطناعي يحتاج مراجعة بشرية وليس بديلاً عن المنهج الموثق.' : 'AI outputs are validated with Zod, but always verify accuracy alongside verified lessons.'}
          >
            <Textarea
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
            />
          </Field>
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={!ready || !input.trim()}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? (isAr ? 'جاري التوليد…' : 'Generating…') : (isAr ? 'توليد' : 'Generate')}</span>
            </Button>
          </div>
        </form>
      </Panel>

      {error && <Alert tone="bad">{error}</Alert>}

      {vocabResult && (
        <Panel
          title={vocabResult.title}
          note={isAr ? 'محتوى مولّد بالذكاء الاصطناعي' : 'AI-generated — verify accuracy'}
          actions={
            lastSavedId ? (
              <Button
                type="button"
                variant="ghost-danger"
                size="sm"
                onClick={async () => {
                  await flagAIItem(lastSavedId, 'Flagged by learner for review');
                  pushToast(isAr ? 'تم تسجيل الملاحظة محلياً.' : 'Issue flagged locally.', 'info');
                }}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isAr ? 'إبلاغ عن خطأ' : 'Flag issue'}</span>
              </Button>
            ) : undefined
          }
        >
          <div className="grid sm:grid-cols-2 gap-3">
            {vocabResult.words.map((w, i) => (
              <Card key={i} className="p-3.5 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[var(--ink)]">{w.word}</span>
                  <span className="text-xs text-[var(--sky)]">{w.translation}</span>
                </div>
                {w.pronunciation && <p className="text-xs font-mono-data text-[var(--ink-muted)]">{w.pronunciation}</p>}
                {w.exampleSentence && <p className="text-xs text-[var(--ink-secondary)] pt-1">{w.exampleSentence}</p>}
                <Button
                  type="button"
                  variant="ghost-success"
                  size="sm"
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
                  className="mt-1"
                >
                  {isAr ? '+ حفظ للمراجعة' : '+ Save to deck'}
                </Button>
              </Card>
            ))}
          </div>
        </Panel>
      )}

      {grammarResult && (
        <Panel
          title={isAr ? 'شرح القاعدة' : 'Grammar explanation'}
          note={isAr ? 'محتوى مولّد بالذكاء الاصطناعي — يُرجى التحقق' : 'AI-generated — verify accuracy'}
        >
          <div className="space-y-4">
            <p className="text-sm text-[var(--ink)] leading-relaxed">{grammarResult.summary}</p>
            <div className="rounded-xl bg-[var(--surface-warm)] p-3.5 font-mono-data text-sm text-[var(--ink)]">{grammarResult.rule}</div>
            <div className="space-y-2">
              {grammarResult.examples.map((ex, i) => (
                <p key={i} className="text-sm text-[var(--ink-secondary)]">
                  <strong className="text-[var(--ink)]">{ex.target}</strong> — {ex.translation}
                </p>
              ))}
            </div>
          </div>
        </Panel>
      )}

      {writingResult && (
        <Panel
          title={isAr ? 'نتيجة المراجعة' : 'Writing feedback'}
          note={isAr ? 'مراجعة مولّدة بالذكاء الاصطناعي' : 'AI-generated feedback'}
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-[var(--ink-muted)]">{isAr ? 'النسخة المصحّحة' : 'Corrected version'}</p>
              <p className="mt-1 text-base font-semibold text-[var(--sage)]">{writingResult.correctedVersion}</p>
            </div>
            <p className="text-sm text-[var(--ink-secondary)]">{writingResult.overallComment}</p>
            {writingResult.mistakes.length > 0 && (
              <div className="space-y-2">
                {writingResult.mistakes.map((m, i) => (
                  <Card key={i} className="text-xs p-3">
                    <span className="line-through text-[var(--danger)]">{m.original}</span> →{' '}
                    <strong className="text-[var(--sage)]">{m.correction}</strong>
                    <p className="mt-1 text-[var(--ink-secondary)]">{m.explanation}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Panel>
      )}

      {aiContent.length > 0 && (
        <Panel title={isAr ? 'السجل المحلي المحفوظ' : 'Saved AI generations'} flush>
          <List>
            {aiContent.slice(0, 5).map((item) => (
              <ListItem
                key={item.id}
                title={item.title}
                end={
                  <div className="flex items-center gap-1.5">
                    <Badge tone="mute">{item.kind}</Badge>
                    {item.flaggedIssue && <Badge tone="warn">Flagged</Badge>}
                  </div>
                }
              />
            ))}
          </List>
        </Panel>
      )}
    </div>
  );
};
