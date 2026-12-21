import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Input, PageHead, Panel, Pill, Seg } from '@insiyab/react';
import { CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { getConversationsForDirection } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';
import { SceneIllustration } from '../components/illustrations/Illustrations';

interface ChatBubble {
  id: string;
  sender: 'partner' | 'learner';
  speakerName: string;
  text: string;
  translation: string;
  feedback?: string;
}

export const ConversationCenterPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const conversationHistory = useAppStore((s) => s.conversationHistory);
  const recordConversationCompletion = useAppStore((s) => s.recordConversationCompletion);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const targetLang: 'ar' | 'en' = direction === 'en-to-ar' ? 'ar' : 'en';
  const ttsLang = targetLang === 'ar' ? 'ar-SA' : 'en-US';

  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const scenarios = getConversationsForDirection(direction);
  const [activeId, setActiveId] = useState(activeConversationId || scenarios[0]?.id || '');
  const [mode, setMode] = useState<'guided' | 'free'>('guided');
  const [turnIdx, setTurnIdx] = useState(0);
  const [freeInput, setFreeInput] = useState('');
  const [completed, setCompleted] = useState(false);

  const scenario = scenarios.find((s) => s.id === activeId) ?? scenarios[0];
  const [messages, setMessages] = useState<ChatBubble[]>(() =>
    scenario && scenario.turns[0]
      ? [{
          id: scenario.turns[0].id,
          sender: 'partner',
          speakerName: scenario.turns[0].speakerName,
          text: scenario.turns[0].text,
          translation: scenario.turns[0].translation,
        }]
      : []
  );

  useEffect(() => {
    if (activeConversationId && scenarios.some((s) => s.id === activeConversationId) && activeConversationId !== activeId) {
      const target = scenarios.find((s) => s.id === activeConversationId)!;
      setActiveId(target.id);
      setTurnIdx(0);
      setFreeInput('');
      setCompleted(false);
      setMessages(
        target.turns[0]
          ? [{
              id: target.turns[0].id,
              sender: 'partner',
              speakerName: target.turns[0].speakerName,
              text: target.turns[0].text,
              translation: target.turns[0].translation,
            }]
          : []
      );
      return;
    }
    const first = scenarios[0];
    if (!first) return;
    if (!scenarios.some((s) => s.id === activeId)) {
      setActiveId(first.id);
      setTurnIdx(0);
      setFreeInput('');
      setCompleted(false);
      setMessages(
        first.turns[0]
          ? [{
              id: first.turns[0].id,
              sender: 'partner',
              speakerName: first.turns[0].speakerName,
              text: first.turns[0].text,
              translation: first.turns[0].translation,
            }]
          : []
      );
    }
  }, [activeConversationId, direction, activeId, scenarios]);

  if (!scenario) return null;

  const resetScenario = (nextScenario = scenario) => {
    setTurnIdx(0);
    setFreeInput('');
    setCompleted(false);
    const first = nextScenario.turns[0];
    setMessages(
      first
        ? [{ id: first.id, sender: 'partner', speakerName: first.speakerName, text: first.text, translation: first.translation }]
        : []
    );
  };

  const advanceAfterLearner = async (replyText: string, translation: string, feedback?: string) => {
    const nextIdx = turnIdx + 2;
    const learnerBubble: ChatBubble = {
      id: `l-${Date.now()}`,
      sender: 'learner',
      speakerName: scenario.learnerRole,
      text: replyText,
      translation,
      feedback,
    };
    const nextPartnerTurn = scenario.turns[nextIdx];
    if (nextPartnerTurn) {
      setMessages((prev) => [
        ...prev,
        learnerBubble,
        {
          id: nextPartnerTurn.id,
          sender: 'partner',
          speakerName: nextPartnerTurn.speakerName,
          text: nextPartnerTurn.text,
          translation: nextPartnerTurn.translation,
        },
      ]);
      setTurnIdx(nextIdx);
    } else {
      setMessages((prev) => [...prev, learnerBubble]);
      setCompleted(true);
      await recordConversationCompletion(scenario.id, isAr ? scenario.title.ar : scenario.title.en, mode);
    }
  };

  const pendingLearnerTurn = !completed ? scenario.turns[turnIdx + 1] : undefined;

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={isAr ? 'مواقف يومية تفاعلية في الوضع الموجّه أو الحر' : 'Structured role-play scenarios in guided or free mode'}
        title={isAr ? 'مركز المحادثات' : 'Conversations'}
        actions={
          <Seg
            label={isAr ? 'وضع المحادثة' : 'Conversation mode'}
            value={mode}
            onValueChange={(val) => setMode(val as 'guided' | 'free')}
            options={[
              { value: 'guided', label: isAr ? 'الوضع الموجّه' : 'Guided mode' },
              { value: 'free', label: isAr ? 'الوضع الحر' : 'Free mode' },
            ]}
          />
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          {scenarios.map((sc) => {
            const active = sc.id === scenario.id;
            const done = conversationHistory[sc.id]?.completed;
            return (
              <Card
                key={sc.id}
                as="button"
                onClick={() => { setActiveId(sc.id); resetScenario(sc); }}
                className={`w-full text-start p-4 flex items-start gap-3 cursor-pointer ${
                  active ? 'border-[var(--ins-primary)]' : ''
                }`}
              >
                <SceneIllustration scene={sc.illustrationKey} className="w-11 h-11 shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <Badge tone={active ? 'brand' : 'mute'}>{sc.level}</Badge>
                    <span className="text-[11px] text-[var(--ink-muted)]">{sc.topic}</span>
                    {done && <Pill tone="ok">{isAr ? 'مكتمل' : 'Done'}</Pill>}
                  </div>
                  <p className="text-sm font-semibold text-[var(--ink)] mt-0.5">{isAr ? sc.title.ar : sc.title.en}</p>
                </div>
              </Card>
            );
          })}

          <Panel title={isAr ? 'مفردات مساعدة' : 'Useful phrases'}>
            <div className="space-y-2.5">
              {scenario.usefulVocab.map((v, i) => (
                <div key={i} className="text-xs flex items-baseline justify-between gap-2">
                  <span className={targetLang === 'ar' ? 'font-arabic text-sm font-medium text-[var(--ink)]' : 'font-medium text-[var(--ink)]'}>
                    {v.word}
                  </span>
                  <span className="text-[var(--ink-muted)]">{v.translation}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <Panel
          className="lg:col-span-8 flex flex-col"
          bare
        >
          <div className="p-5 border-b border-[var(--border)] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                {isAr ? scenario.title.ar : scenario.title.en}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                {isAr ? scenario.description.ar : scenario.description.en}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => resetScenario(scenario)}
              className="shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة' : 'Restart'}</span>
            </Button>
          </div>

          <div className="flex-1 p-5 space-y-4 min-h-[260px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'learner' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    m.sender === 'learner'
                      ? 'bg-[var(--ins-primary)] text-[var(--ins-on-primary)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink)] border border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="text-[11px] opacity-75">{m.speakerName}</span>
                    {m.sender === 'partner' && <AudioButton text={m.text} lang={ttsLang} />}
                  </div>
                  <p
                    dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                    className={`text-base font-medium ${targetLang === 'ar' ? 'font-arabic text-lg' : ''}`}
                  >
                    {m.text}
                  </p>
                  <p className="mt-1 text-xs opacity-80">{m.translation}</p>
                </div>
                {m.feedback && (
                  <p className="mt-1.5 text-xs text-[var(--sage)]">{m.feedback}</p>
                )}
              </div>
            ))}
          </div>

          <div className="p-5 border-t border-[var(--border)] bg-[var(--canvas)]/60 rounded-b-[var(--ins-r-xl)]">
            {completed ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Pill tone="ok">
                  <CheckCircle2 className="w-3.5 h-3.5 inline me-1" />
                  {isAr ? 'أكملت المحادثة بنجاح (+30 نقطة)' : 'Role-play complete (+30 XP)'}
                </Pill>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => resetScenario(scenario)}
                >
                  {isAr ? 'إعادة التدريب' : 'Practice again'}
                </Button>
              </div>
            ) : pendingLearnerTurn ? (
              mode === 'guided' && pendingLearnerTurn.suggestedReplies ? (
                <div className="space-y-2">
                  <p className="text-xs text-[var(--ink-muted)] mb-2">
                    {pendingLearnerTurn.translation}
                  </p>
                  {pendingLearnerTurn.suggestedReplies.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        advanceAfterLearner(
                          r.text,
                          r.translation,
                          isAr ? r.feedback.ar : r.feedback.en
                        )
                      }
                      className="w-full text-start px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--sky)] hover:bg-[var(--sky-soft)] transition-colors cursor-pointer"
                    >
                      <p dir={targetLang === 'ar' ? 'rtl' : 'ltr'} className={`text-sm font-semibold text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic text-base' : ''}`}>
                        {r.text}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">{r.translation}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!freeInput.trim()) return;
                    const best = pendingLearnerTurn.suggestedReplies?.find((x) => x.isBest);
                    advanceAfterLearner(
                      freeInput.trim(),
                      best ? `${isAr ? 'نموذج مقترح: ' : 'Model reply: '}${best.text}` : ''
                    );
                    setFreeInput('');
                  }}
                  className="flex gap-2"
                >
                  <Input
                    type="text"
                    dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                    value={freeInput}
                    onChange={(e) => setFreeInput(e.target.value)}
                    placeholder={isAr ? 'اكتب ردك بحرية…' : 'Type your own reply…'}
                    className="flex-1"
                  />
                  <Button type="submit" variant="primary">
                    <Send className="w-4 h-4" />
                    <span>{isAr ? 'إرسال' : 'Send'}</span>
                  </Button>
                </form>
              )
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
};
