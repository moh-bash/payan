import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Download, Trash2, Upload } from 'lucide-react';
import { callAIProvider } from '../lib/ai/adapters';
import { listVoicesForLang } from '../lib/audio/tts';
import { clearAllLocalData, db, estimateStorageUsage, exportAllDataAsJson } from '../lib/database/db';
import { ExportPayloadSchema } from '../lib/validation/schemas';
import { getSavedAIApiKey, saveAIApiKey, useAppStore } from '../stores/useAppStore';

export const SettingsPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const translationConfig = useAppStore((s) => s.translationConfig);
  const createOrUpdateProfile = useAppStore((s) => s.createOrUpdateProfile);
  const saveAIConfig = useAppStore((s) => s.saveAIConfig);
  const saveTranslationConfig = useAppStore((s) => s.saveTranslationConfig);
  const switchDirection = useAppStore((s) => s.switchDirection);
  const pushToast = useAppStore((s) => s.pushToast);
  const reloadFromDb = useAppStore((s) => s.reloadFromDb);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';

  const [name, setName] = useState(profile?.name ?? '');
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoalMinutes ?? 15);
  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedAIApiKey(aiConfig.persistLocally));
  const [persistWarningAck, setPersistWarningAck] = useState(aiConfig.persistLocally);
  const [testingAI, setTestingAI] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{ usedBytes: number; quotaBytes: number } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [voicesAr, setVoicesAr] = useState<{ name: string; lang: string }[]>([]);
  const [voicesEn, setVoicesEn] = useState<{ name: string; lang: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    estimateStorageUsage().then(setStorageInfo);
    const loadVoices = () => {
      setVoicesAr(listVoicesForLang('ar'));
      setVoicesEn(listVoicesForLang('en'));
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const handleExport = async () => {
    const json = await exportAllDataAsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bayan-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(isAr ? 'تم تصدير جميع بياناتك بنجاح.' : 'Exported all local progress as JSON.', 'success');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = ExportPayloadSchema.parse(JSON.parse(text));
      if (parsed.profile?.length) await db.profile.bulkPut(parsed.profile as never[]);
      if (parsed.lessonProgress?.length) await db.lessonProgress.bulkPut(parsed.lessonProgress as never[]);
      if (parsed.vocabulary?.length) await db.vocabulary.bulkPut(parsed.vocabulary as never[]);
      if (parsed.activityLogs?.length) await db.activityLogs.bulkPut(parsed.activityLogs as never[]);
      if (parsed.bookmarks?.length) await db.bookmarks.bulkPut(parsed.bookmarks as never[]);
      await reloadFromDb();
      pushToast(isAr ? 'تم استيراد البيانات بنجاح.' : 'Backup imported and verified successfully.', 'success');
    } catch {
      pushToast(isAr ? 'ملف النسخة الاحتياطية غير صالح.' : 'Invalid backup file. Existing data was not modified.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveAI = () => {
    saveAIApiKey(apiKeyInput.trim(), persistWarningAck);
    saveAIConfig({ ...aiConfig, persistLocally: persistWarningAck });
    pushToast(isAr ? 'تم حفظ إعدادات الذكاء الاصطناعي.' : 'AI configuration updated.', 'success');
  };

  const handleTestAI = async () => {
    setTestingAI(true);
    setTestResult(null);
    saveAIApiKey(apiKeyInput.trim(), persistWarningAck);
    const res = await callAIProvider(
      { ...aiConfig, enabled: true, persistLocally: persistWarningAck },
      [{ role: 'user', content: 'Reply with the single word: OK' }],
      { temperature: 0 }
    );
    setTestingAI(false);
    setTestResult(res.ok ? 'Connection succeeded.' : `Error: ${res.error}`);
  };

  const handleClearAll = async () => {
    await clearAllLocalData();
    await reloadFromDb();
    setConfirmClear(false);
    pushToast(isAr ? 'تم حذف جميع البيانات المحلية.' : 'All local data deleted.', 'info');
  };

  const fmtMB = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
          {isAr ? 'الإعدادات وإدارة البيانات' : 'Settings & Data'}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          {isAr ? 'تحكم في ملفك المحلي، الأصوات، الترجمة، الذكاء الاصطناعي الاختياري، والنسخ الاحتياطي.' : 'Manage your local profile, voices, optional AI provider, and offline backups.'}
        </p>
      </div>

      {/* Learner Profile & Direction */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--ink)]">
          {isAr ? 'ملف المتعلم ومسار التعلم' : 'Profile & learning path'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'الاسم' : 'Display name'}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'الهدف اليومي (دقائق)' : 'Daily goal (minutes)'}</span>
            <input
              type="number"
              min={5}
              max={120}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="mt-1 w-full px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm font-mono-data text-[var(--ink)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => switchDirection('en-to-ar')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${profile?.learningDirection === 'en-to-ar' ? 'border-[var(--brand)] bg-[var(--surface-subtle)] text-[var(--ink)]' : 'border-[var(--border)] text-[var(--ink-secondary)]'}`}
            >
              Learn Arabic (EN UI)
            </button>
            <button
              type="button"
              onClick={() => switchDirection('ar-to-en')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${profile?.learningDirection === 'ar-to-en' ? 'border-[var(--brand)] bg-[var(--surface-subtle)] text-[var(--ink)]' : 'border-[var(--border)] text-[var(--ink-secondary)]'}`}
            >
              تعلّم الإنجليزية (AR UI)
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              createOrUpdateProfile({ name: name.trim() || 'Learner', dailyGoalMinutes: Math.max(5, Math.min(120, dailyGoal)) });
              pushToast(isAr ? 'تم حفظ الإعدادات.' : 'Profile saved.', 'success');
            }}
            className="px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium cursor-pointer"
          >
            {isAr ? 'حفظ' : 'Save profile'}
          </button>
        </div>
      </section>

      {/* Audio & Translation Providers */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--ink)]">
          {isAr ? 'النطق الصوتي ومزود الترجمة' : 'Audio & translation providers'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'الصوت العربي (المتصفح)' : 'Arabic TTS voice'}</span>
            <select
              value={profile?.preferredTtsVoiceAr ?? ''}
              onChange={(e) => createOrUpdateProfile({ preferredTtsVoiceAr: e.target.value || undefined })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            >
              <option value="">Default system voice</option>
              {voicesAr.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'الصوت الإنجليزي (المتصفح)' : 'English TTS voice'}</span>
            <select
              value={profile?.preferredTtsVoiceEn ?? ''}
              onChange={(e) => createOrUpdateProfile({ preferredTtsVoiceEn: e.target.value || undefined })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            >
              <option value="">Default system voice</option>
              {voicesEn.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border)]">
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'مزود الترجمة للنقر على الكلمات' : 'Remote translation fallback'}</span>
            <select
              value={translationConfig.provider}
              onChange={(e) => saveTranslationConfig({ ...translationConfig, provider: e.target.value as 'local-only' | 'mymemory' | 'libretranslate' })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            >
              <option value="local-only">Offline dictionary only (recommended)</option>
              <option value="mymemory">MyMemory free API (rate-limited)</option>
              <option value="libretranslate">LibreTranslate custom endpoint</option>
            </select>
          </label>
          {translationConfig.provider === 'libretranslate' && (
            <label className="block">
              <span className="text-xs text-[var(--ink-muted)]">LibreTranslate Endpoint</span>
              <input
                type="url"
                value={translationConfig.libreTranslateEndpoint}
                onChange={(e) => saveTranslationConfig({ ...translationConfig, libreTranslateEndpoint: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
              />
            </label>
          )}
        </div>
      </section>

      {/* Optional AI BYOK Configuration */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-[var(--ink)]">
            {isAr ? 'الذكاء الاصطناعي الاختياري (BYOK)' : 'Optional AI provider (BYOK)'}
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={aiConfig.enabled}
              onChange={(e) => saveAIConfig({ ...aiConfig, enabled: e.target.checked })}
            />
            <span>{isAr ? 'تفعيل' : 'Enabled'}</span>
          </label>
        </div>

        <div className="rounded-lg bg-[var(--warning-soft)] p-3.5 text-xs text-[var(--warning)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            {isAr
              ? 'لأن المنصة بدون خادم، يتم إرسال مفتاح API مباشرة من المتصفح إلى المزود. يُحفظ المفتاح في sessionStorage افتراضياً ولا يُسجّل في أي مكان.'
              : 'Because there is no backend, requests go directly from your browser to the configured provider. API keys are kept in session storage by default and never logged or embedded.'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'المزود' : 'Provider'}</span>
            <select
              value={aiConfig.provider}
              onChange={(e) =>
                saveAIConfig({
                  ...aiConfig,
                  provider: e.target.value as 'gemini' | 'openai-compatible',
                  model: e.target.value === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini',
                })
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            >
              <option value="gemini">Google Gemini API</option>
              <option value="openai-compatible">OpenAI-compatible endpoint</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'النموذج' : 'Model'}</span>
            <input
              type="text"
              value={aiConfig.model}
              onChange={(e) => saveAIConfig({ ...aiConfig, model: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm font-mono-data text-[var(--ink)]"
            />
          </label>
        </div>

        {aiConfig.provider === 'openai-compatible' && (
          <label className="block">
            <span className="text-xs text-[var(--ink-muted)]">Chat Completions Endpoint URL</span>
            <input
              type="url"
              placeholder="https://api.openai.com/v1/chat/completions"
              value={aiConfig.endpoint}
              onChange={(e) => saveAIConfig({ ...aiConfig, endpoint: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
          </label>
        )}

        <label className="block">
          <span className="text-xs text-[var(--ink-muted)]">{isAr ? 'مفتاح API' : 'API Key'}</span>
          <input
            type="password"
            autoComplete="off"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="Enter your own API key…"
            className="mt-1 w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-sm font-mono-data text-[var(--ink)]"
          />
        </label>

        <label className="flex items-start gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={persistWarningAck}
            onChange={(e) => setPersistWarningAck(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            {isAr
              ? 'أوافق على حفظ المفتاح محلياً في المتصفح (localStorage) عبر الجلسات. أدرك أن التخزين في المتصفح ليس خزنة مشفرة.'
              : 'Optionally persist my key in localStorage across browser sessions (I understand browser storage is not completely secure).'}
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleSaveAI} className="px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium cursor-pointer">
            {isAr ? 'حفظ الإعدادات' : 'Save key'}
          </button>
          <button type="button" onClick={handleTestAI} disabled={testingAI || !apiKeyInput.trim()} className="px-4 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] disabled:opacity-40 cursor-pointer">
            {testingAI ? 'Testing…' : isAr ? 'اختبار الاتصال' : 'Test connection'}
          </button>
          <button
            type="button"
            onClick={() => {
              setApiKeyInput('');
              saveAIApiKey('', false);
              saveAIConfig({ ...aiConfig, enabled: false, persistLocally: false });
              setPersistWarningAck(false);
              pushToast(isAr ? 'تم حذف المفتاح.' : 'API key removed.', 'info');
            }}
            className="px-3 py-2 text-xs text-[var(--danger)] hover:underline cursor-pointer"
          >
            {isAr ? 'حذف المفتاح' : 'Remove credentials'}
          </button>
        </div>
        {testResult && <p className="text-xs font-mono-data text-[var(--ink-secondary)]">{testResult}</p>}
      </section>

      {/* Local Data Management */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-[var(--ink)]">
            {isAr ? 'البيانات المحلية والنسخ الاحتياطي' : 'Local data & backups'}
          </h2>
          {storageInfo && (
            <span className="font-mono-data text-xs text-[var(--ink-muted)]">
              {fmtMB(storageInfo.usedBytes)} / {fmtMB(storageInfo.quotaBytes)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{isAr ? 'استيراد JSON' : 'Import JSON'}</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          <button type="button" onClick={() => setConfirmClear(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--danger)]/40 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'حذف جميع البيانات' : 'Delete all local data'}</span>
          </button>
        </div>

        {confirmClear && (
          <div className="rounded-lg bg-[var(--danger-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--danger)] font-medium">
              {isAr ? 'سيتم حذف جميع الدروس المكتملة والمفردات والإعدادات نهائياً من هذا الجهاز.' : 'This permanently clears all progress, vocabulary, and keys on this device.'}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmClear(false)} className="px-3 py-1.5 rounded bg-[var(--surface)] text-xs text-[var(--ink)] cursor-pointer">
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="button" onClick={handleClearAll} className="px-3 py-1.5 rounded bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer">
                {isAr ? 'تأكيد الحذف' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
