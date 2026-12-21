import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, PageHead, Panel, Pill } from '@insiyab/react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { getListeningForDirection } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';

export const ListeningCenterPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const listeningHistory = useAppStore((s) => s.listeningHistory);
  const recordListeningCompletion = useAppStore((s) => s.recordListeningCompletion);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const targetLang: 'ar' | 'en' = direction === 'en-to-ar' ? 'ar' : 'en';
  const ttsLang = targetLang === 'ar' ? 'ar-SA' : 'en-US';

  const activeListeningId = useAppStore((s) => s.activeListeningId);
  const tracks = getListeningForDirection(direction);
  const [selectedId, setSelectedId] = useState<string>(activeListeningId || tracks[0]?.id || '');
  const [showTranscript, setShowTranscript] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (activeListeningId && tracks.some((t) => t.id === activeListeningId)) {
      setSelectedId(activeListeningId);
      setAnswers({});
      setChecked(false);
      return;
    }
    if (tracks.length && !tracks.some((t) => t.id === selectedId)) {
      setSelectedId(tracks[0].id);
      setAnswers({});
      setChecked(false);
    }
  }, [activeListeningId, direction, selectedId, tracks]);

  const track = tracks.find((t) => t.id === selectedId) ?? tracks[0];
  if (!track) return null;

  const fullText = track.lines.map((l) => l.text).join('. ');

  const handleCheck = async () => {
    const right = track.questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const score = track.questions.length ? Math.round((right / track.questions.length) * 100) : 100;
    await recordListeningCompletion(track.id, isAr ? track.title.ar : track.title.en, score);
    setChecked(true);
  };

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={isAr ? 'تدريب الاستماع بسرعة عادية وبطيئة عبر النطق الصوتي للمتصفح' : 'Dialogue and sentence audio with normal and slow speed controls'}
        title={isAr ? 'مركز الاستماع' : 'Listening Center'}
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {tracks.map((t) => {
            const active = t.id === track.id;
            const done = listeningHistory[t.id]?.completed;
            return (
              <Card
                key={t.id}
                as="button"
                onClick={() => { setSelectedId(t.id); setAnswers({}); setChecked(false); }}
                className={`w-full text-start p-4 cursor-pointer transition-colors ${
                  active ? 'border-[var(--ins-primary)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <Badge tone={active ? 'brand' : 'mute'}>{t.level}</Badge>
                  <span className="text-[11px] text-[var(--ink-muted)]">{t.kind} · {t.durationLabel}</span>
                  {done && <Pill tone="ok">{isAr ? 'مكتمل' : 'Done'}</Pill>}
                </div>
                <h2 className="mt-1 text-sm font-semibold text-[var(--ink)]">
                  {isAr ? t.title.ar : t.title.en}
                </h2>
              </Card>
            );
          })}
        </div>

        <Panel
          className="lg:col-span-8"
          title={
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Badge tone="brand">{track.level}</Badge>
                <Badge tone="mute">{track.topic}</Badge>
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                {isAr ? track.title.ar : track.title.en}
              </h2>
            </div>
          }
          actions={
            <div className="flex items-center gap-2 shrink-0">
              <AudioButton text={fullText} lang={ttsLang} size="md" label={isAr ? 'تشغيل الكل' : 'Play all'} />
              <AudioButton text={fullText} lang={ttsLang} slow size="md" label={isAr ? 'بطيء' : 'Slow'} />
            </div>
          }
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {isAr ? 'النص المكتوب' : 'Transcript'}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowTranscript((v) => !v)}
              >
                {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showTranscript ? (isAr ? 'إخفاء للاختبار' : 'Hide to test ear') : (isAr ? 'إظهار النص' : 'Show transcript')}</span>
              </Button>
            </div>

            {showTranscript && (
              <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] px-4 bg-[var(--canvas)]/60">
                {track.lines.map((line, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      {line.speaker && <p className="text-[11px] font-medium text-[var(--ink-muted)]">{line.speaker}</p>}
                      <p
                        dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                        className={`text-base font-medium text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic text-lg' : ''}`}
                      >
                        {line.text}
                      </p>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{line.translation}</p>
                    </div>
                    <AudioButton text={line.text} lang={ttsLang} />
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-[var(--border)] space-y-4">
              <h3 className="text-sm font-semibold text-[var(--ink)]">
                {isAr ? 'سؤال الفهم السماعي' : 'Listening check'}
              </h3>
              {track.questions.map((q) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm text-[var(--ink)]">{isAr ? q.question.ar : q.question.en}</p>
                  <div className="grid gap-2">
                    {q.options.map((opt) => {
                      const picked = answers[q.id] === opt.id;
                      const right = checked && opt.id === q.correctOptionId;
                      const wrong = checked && picked && !right;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={checked}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className={`text-start px-4 py-2.5 rounded-xl border text-sm cursor-pointer disabled:cursor-default transition-colors ${
                            right
                              ? 'border-[var(--sage)] bg-[var(--sage-soft)]'
                              : wrong
                                ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                                : picked
                                  ? 'border-[var(--sky)] bg-[var(--sky-soft)]'
                                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {checked && <p className="text-xs text-[var(--ink-secondary)]">{isAr ? q.explanation.ar : q.explanation.en}</p>}
                </div>
              ))}
              {!checked ? (
                <Button
                  type="button"
                  variant="primary"
                  disabled={Object.keys(answers).length < track.questions.length}
                  onClick={handleCheck}
                >
                  {isAr ? 'تحقق من الإجابة' : 'Check Answer'}
                </Button>
              ) : (
                <Pill tone="ok">
                  <CheckCircle2 className="w-3.5 h-3.5 inline me-1" />
                  {isAr ? 'تم إكمال التدريب (+20 نقطة)' : 'Listening complete (+20 XP)'}
                </Pill>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};
