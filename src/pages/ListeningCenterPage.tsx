import React, { useEffect, useState } from 'react';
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

  const tracks = getListeningForDirection(direction);
  const [selectedId, setSelectedId] = useState<string>(tracks[0]?.id ?? '');
  const [showTranscript, setShowTranscript] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (tracks.length && !tracks.some((t) => t.id === selectedId)) {
      setSelectedId(tracks[0].id);
      setAnswers({});
      setChecked(false);
    }
  }, [direction, selectedId, tracks]);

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
      <div>
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          {isAr ? 'تدريب الاستماع بسرعة عادية وبطيئة عبر النطق الصوتي للمتصفح' : 'Dialogue and sentence audio with normal and slow speed controls'}
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
          {isAr ? 'مركز الاستماع' : 'Listening Center'}
        </h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {tracks.map((t) => {
            const active = t.id === track.id;
            const done = listeningHistory[t.id]?.completed;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => { setSelectedId(t.id); setAnswers({}); setChecked(false); }}
                className={`w-full text-start p-4 rounded-xl border cursor-pointer transition-colors ${
                  active
                    ? 'border-[var(--brand)] bg-[var(--surface)]'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p className="text-xs text-[var(--ink-muted)]">
                  {t.level} · {t.kind} · {t.durationLabel} {done ? `· ${isAr ? 'مكتمل' : 'Done'}` : ''}
                </p>
                <h2 className="mt-1 text-sm font-semibold text-[var(--ink)]">
                  {isAr ? t.title.ar : t.title.en}
                </h2>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">{track.level} · {track.topic}</p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--ink)]">
                {isAr ? track.title.ar : track.title.en}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <AudioButton text={fullText} lang={ttsLang} size="md" label={isAr ? 'تشغيل الكل' : 'Play all'} />
              <AudioButton text={fullText} lang={ttsLang} slow size="md" label={isAr ? 'بطيء' : 'Slow'} />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {isAr ? 'النص المكتوب' : 'Transcript'}
            </span>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--sky)] cursor-pointer"
            >
              {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showTranscript ? (isAr ? 'إخفاء للاختبار' : 'Hide to test ear') : (isAr ? 'إظهار النص' : 'Show transcript')}</span>
            </button>
          </div>

          {showTranscript && (
            <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] px-4">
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

          {/* Comprehension */}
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
                        className={`text-start px-4 py-2.5 rounded-lg border text-sm cursor-pointer disabled:cursor-default ${
                          right
                            ? 'border-[var(--sage)] bg-[var(--sage-soft)]'
                            : wrong
                              ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                              : picked
                                ? 'border-[var(--sky)] bg-[var(--sky-soft)]'
                                : 'border-[var(--border)] hover:bg-[var(--surface-subtle)]'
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
              <button
                type="button"
                disabled={Object.keys(answers).length < track.questions.length}
                onClick={handleCheck}
                className="px-5 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium disabled:opacity-40 cursor-pointer"
              >
                {isAr ? 'تحقق من الإجابة' : 'Check Answer'}
              </button>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--sage)]">
                <CheckCircle2 className="w-4 h-4" />
                {isAr ? 'تم إكمال التدريب (+20 نقطة)' : 'Listening complete (+20 XP)'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
