import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Check,
  Field,
  Glass,
  Input,
  PageHead,
  Panel,
  Radio,
  Select,
  Switch,
} from '@insiyab/react';
import { AlertTriangle, Archive, CheckCircle2, Download, Moon, Sun, Trash2, Upload, X } from 'lucide-react';
import { INTERFACE_LANGUAGES, UI_COPY } from '../config/i18n';
import { callAIProvider } from '../lib/ai/adapters';
import { listVoicesForLang } from '../lib/audio/tts';
import {
  BACKUP_TABLE_KEYS,
  importBackupData,
  previewBackupImport,
  type BackupImportResult,
  type BackupPreview,
  type BackupTableKey,
} from '../lib/database/backup';
import { clearAllLocalData, estimateStorageUsage, exportAllDataAsJson } from '../lib/database/db';
import { getSavedAIApiKey, saveAIApiKey, useAppStore } from '../stores/useAppStore';
import type { UILanguage } from '../types';

const INTERFACE_ORDER: UILanguage[] = ['en', 'fr', 'es', 'ar'];

export const SettingsPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const legacyArchive = useAppStore((s) => s.legacyArchive);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const translationConfig = useAppStore((s) => s.translationConfig);
  const createOrUpdateProfile = useAppStore((s) => s.createOrUpdateProfile);
  const setInterfaceLanguage = useAppStore((s) => s.setInterfaceLanguage);
  const saveAIConfig = useAppStore((s) => s.saveAIConfig);
  const saveTranslationConfig = useAppStore((s) => s.saveTranslationConfig);
  const pushToast = useAppStore((s) => s.pushToast);
  const reloadFromDb = useAppStore((s) => s.reloadFromDb);

  const uiLang: UILanguage = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];

  const [name, setName] = useState(profile?.name ?? '');
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoalMinutes ?? 15);
  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedAIApiKey(aiConfig.persistLocally));
  const [persistWarningAck, setPersistWarningAck] = useState(aiConfig.persistLocally);
  const [testingAI, setTestingAI] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{ usedBytes: number; quotaBytes: number } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [voicesAr, setVoicesAr] = useState<{ name: string; lang: string }[]>([]);
  const [pendingRawJson, setPendingRawJson] = useState<string | null>(null);
  const [backupPreview, setBackupPreview] = useState<BackupPreview | null>(null);
  const [backupError, setBackupError] = useState<{ message: string; details: string[] } | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<BackupImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    estimateStorageUsage().then(setStorageInfo);
    const loadVoices = () => {
      setVoicesAr(listVoicesForLang('ar'));
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const archiveSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of legacyArchive) {
      counts[item.kind] = (counts[item.kind] ?? 0) + 1;
    }
    return counts;
  }, [legacyArchive]);

  const handleExport = async () => {
    try {
      const json = await exportAllDataAsJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bayan-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast(isAr ? 'تم تصدير جميع الجداول المحلية الاثني عشر بنجاح.' : 'Exported all 12 local tables as JSON.', 'success');
    } catch {
      pushToast(isAr ? 'تعذر تصدير البيانات المحلية.' : 'Could not export local data.', 'error');
    }
  };

  const handleExportLegacyArchive = () => {
    const blob = new Blob([JSON.stringify(legacyArchive, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bayan-legacy-english-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(isAr ? 'تم تصدير الأرشيف القديم بنجاح.' : 'Exported archived legacy records.', 'success');
  };

  const resetImportState = () => {
    setPendingRawJson(null);
    setBackupPreview(null);
    setBackupError(null);
    setImportMode('merge');
    setConfirmReplace(false);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportReport(null);
    setBackupError(null);
    setBackupPreview(null);
    setConfirmReplace(false);
    try {
      const text = await file.text();
      const preview = await previewBackupImport(text);
      if (!preview.ok) {
        setBackupError({ message: preview.error, details: preview.details });
        pushToast(isAr ? 'ملف النسخة الاحتياطية غير صالح.' : 'Backup validation failed. No data changed.', 'error');
        return;
      }
      setPendingRawJson(text);
      setBackupPreview(preview);
      setImportMode('merge');
    } catch {
      setBackupError({
        message: isAr ? 'تعذر قراءة ملف النسخة الاحتياطية.' : 'Could not read the selected backup file.',
        details: [],
      });
    }
  };

  const executeImport = async () => {
    if (!pendingRawJson || !backupPreview) return;
    if (importMode === 'replace' && !confirmReplace) return;
    setImporting(true);
    const result = await importBackupData(pendingRawJson, importMode);
    setImporting(false);
    if (!result.ok) {
      setBackupError({ message: result.error, details: [] });
      pushToast(result.error, 'error');
      return;
    }
    setImportReport(result);
    resetImportState();
    await reloadFromDb();
    await estimateStorageUsage().then(setStorageInfo);
    const msg =
      result.totalSkippedDuplicates > 0
        ? isAr
          ? `اكتمل الاستيراد: أُضيف ${result.totalInserted}، حُدّث ${result.totalUpdated}، وتم تخطي ${result.totalSkippedDuplicates} مكرر.`
          : `Restored: ${result.totalInserted} added, ${result.totalUpdated} updated, ${result.totalSkippedDuplicates} duplicates skipped.`
        : isAr
          ? `اكتمل الاستيراد بنجاح: أُضيف ${result.totalInserted} وحُدّث ${result.totalUpdated}.`
          : `Backup restored: ${result.totalInserted} added, ${result.totalUpdated} updated.`;
    pushToast(msg, 'success');
  };

  const tableLabels: Record<BackupTableKey, string> = {
    profile: isAr ? 'الملف الشخصي' : uiLang === 'fr' ? 'Profil' : uiLang === 'es' ? 'Perfil' : 'Profile',
    lessonProgress: isAr ? 'تقدم الدروس' : uiLang === 'fr' ? 'Leçons' : uiLang === 'es' ? 'Lecciones' : 'Lesson progress',
    vocabulary: isAr ? 'المفردات' : uiLang === 'fr' ? 'Vocabulaire' : uiLang === 'es' ? 'Vocabulario' : 'Vocabulary',
    activityLogs: isAr ? 'سجل النشاط' : uiLang === 'fr' ? 'Activité' : uiLang === 'es' ? 'Actividad' : 'Activity logs',
    bookmarks: isAr ? 'المحفوظات' : uiLang === 'fr' ? 'Favoris' : uiLang === 'es' ? 'Marcadores' : 'Bookmarks',
    readingHistory: isAr ? 'سجل القراءة' : uiLang === 'fr' ? 'Lecture' : uiLang === 'es' ? 'Lectura' : 'Reading history',
    listeningHistory: isAr ? 'سجل الاستماع' : uiLang === 'fr' ? 'Écoute' : uiLang === 'es' ? 'Escucha' : 'Listening history',
    conversationHistory: isAr ? 'سجل المحادثات' : uiLang === 'fr' ? 'Conversations' : uiLang === 'es' ? 'Conversaciones' : 'Conversations',
    aiContent: isAr ? 'محتوى الذكاء الاصطناعي' : uiLang === 'fr' ? 'Contenu IA' : uiLang === 'es' ? 'Contenido IA' : 'AI content',
    legacyArchive: isAr ? 'الأرشيف القديم' : uiLang === 'fr' ? 'Archive héritée' : uiLang === 'es' ? 'Archivo legado' : 'Legacy archive',
    lessonSessions: isAr ? 'جلسات الدروس' : uiLang === 'fr' ? 'Sessions de leçons' : uiLang === 'es' ? 'Sesiones de lección' : 'Lesson sessions',
    exerciseAttempts: isAr ? 'محاولات التمارين' : uiLang === 'fr' ? 'Tentatives d’exercices' : uiLang === 'es' ? 'Intentos de ejercicio' : 'Exercise attempts',
    assessmentHistory: isAr ? 'سجل التقييمات' : uiLang === 'fr' ? 'Évaluations' : uiLang === 'es' ? 'Evaluaciones' : 'Assessment history',
  };

  const handleSaveAI = () => {
    saveAIApiKey(apiKeyInput.trim(), persistWarningAck);
    saveAIConfig({ ...aiConfig, persistLocally: persistWarningAck });
    pushToast(isAr ? 'تم حفظ إعدادات الذكاء الاصطناعي.' : 'AI configuration updated.', 'success');
  };

  const handleTestAI = async () => {
    setTestingAI(true);
    setTestResult(null);
    if (aiConfig.provider === 'openai-compatible') {
      saveAIApiKey(apiKeyInput.trim(), persistWarningAck);
    }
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
      <PageHead
        title={isAr ? 'الإعدادات وإدارة البيانات' : uiLang === 'fr' ? 'Paramètres et données' : uiLang === 'es' ? 'Ajustes y datos' : 'Settings & Data'}
        sub={
          isAr
            ? 'تحكم في ملفك المحلي، لغة الواجهة، الصوت العربي، الذكاء الاصطناعي الاختياري، والنسخ الاحتياطي.'
            : 'Manage your local profile, interface language, Arabic voice, optional AI provider, and offline backups.'
        }
      />

      {/* Learner Profile & Interface Language */}
      <Panel title={isAr ? 'ملف المتعلم ولغة الواجهة' : uiLang === 'fr' ? 'Profil et langue de l’interface' : uiLang === 'es' ? 'Perfil e idioma de interfaz' : 'Profile & interface language'}>
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={isAr ? 'الاسم' : uiLang === 'fr' ? 'Nom affiché' : uiLang === 'es' ? 'Nombre' : 'Display name'}>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label={isAr ? 'الهدف اليومي (دقائق)' : uiLang === 'fr' ? 'Objectif quotidien (min)' : uiLang === 'es' ? 'Meta diaria (min)' : 'Daily goal (minutes)'}>
              <Input
                type="number"
                min={5}
                max={120}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="font-mono-data"
              />
            </Field>
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium text-[var(--ink-secondary)]">
              {copy.common.interfaceLanguage} <span className="text-[var(--ink-muted)]">· {copy.targetLabel}</span>
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {INTERFACE_ORDER.map((code) => {
                  const meta = INTERFACE_LANGUAGES[code];
                  return (
                    <Button
                      key={code}
                      type="button"
                      variant={uiLang === code ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setInterfaceLanguage(code)}
                    >
                      {meta.nativeName}
                    </Button>
                  );
                })}
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  createOrUpdateProfile({
                    name: name.trim() || (isAr ? 'متعلم' : 'Learner'),
                    dailyGoalMinutes: Math.max(5, Math.min(120, dailyGoal)),
                  });
                  pushToast(isAr ? 'تم حفظ الإعدادات.' : 'Profile saved.', 'success');
                }}
              >
                {copy.common.save}
              </Button>
            </div>
            {(uiLang === 'fr' || uiLang === 'es') && (
              <p className="text-[11px] text-[var(--ink-muted)]">
                {uiLang === 'fr'
                  ? 'La navigation et les commandes sont en français ; certaines gloses détaillées du programme s’affichent encore en anglais.'
                  : 'La navegación y los controles están en español; algunas glosas detalladas del currículo siguen mostrándose en inglés.'}
              </p>
            )}
          </div>
        </div>
      </Panel>

      {/* Appearance: Light / Dark Mode Switch */}
      <Panel title={isAr ? 'المظهر' : uiLang === 'fr' ? 'Apparence' : uiLang === 'es' ? 'Apariencia' : 'Appearance'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--ink)]">
              {isAr ? 'وضع العرض' : uiLang === 'fr' ? 'Thème de couleur' : uiLang === 'es' ? 'Tema de color' : 'Color theme'}
            </p>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              {isAr
                ? 'اختر بين المظهر الفاتح والمظهر الداكن المريح للعين.'
                : 'Switch between light mode and dark mode anytime.'}
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label={isAr ? 'اختيار المظهر' : 'Choose color theme'}
            className="inline-flex items-center p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0"
          >
            <button
              type="button"
              role="radio"
              aria-checked={(profile?.theme ?? 'light') === 'light'}
              onClick={() => createOrUpdateProfile({ theme: 'light' })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap min-h-[38px] ${
                (profile?.theme ?? 'light') === 'light'
                  ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{isAr ? 'فاتح' : uiLang === 'fr' ? 'Clair' : uiLang === 'es' ? 'Claro' : 'Light'}</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={profile?.theme === 'dark'}
              onClick={() => createOrUpdateProfile({ theme: 'dark' })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap min-h-[38px] ${
                profile?.theme === 'dark'
                  ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{isAr ? 'داكن' : uiLang === 'fr' ? 'Sombre' : uiLang === 'es' ? 'Oscuro' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </Panel>

      {/* Audio & Translation Providers */}
      <Panel title={isAr ? 'النطق الصوتي العربي ومزود الترجمة' : 'Arabic audio & translation providers'}>
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={isAr ? 'الصوت العربي (المتصفح)' : 'Arabic TTS voice'}>
              <Select
                value={profile?.preferredTtsVoiceAr ?? ''}
                onChange={(e) => createOrUpdateProfile({ preferredTtsVoiceAr: e.target.value || undefined })}
              >
                <option value="">Default system Arabic voice</option>
                {voicesAr.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
              </Select>
            </Field>
            <Field label={isAr ? 'مزود الترجمة للنقر على الكلمات' : 'Remote translation fallback'}>
              <Select
                value={translationConfig.provider}
                onChange={(e) => saveTranslationConfig({ ...translationConfig, provider: e.target.value as 'local-only' | 'mymemory' | 'libretranslate' })}
              >
                <option value="local-only">Offline dictionary only (recommended)</option>
                <option value="mymemory">MyMemory free API (rate-limited)</option>
                <option value="libretranslate">LibreTranslate custom endpoint</option>
              </Select>
            </Field>
          </div>

          {translationConfig.provider === 'libretranslate' && (
            <Field label="LibreTranslate Endpoint">
              <Input
                type="url"
                value={translationConfig.libreTranslateEndpoint}
                onChange={(e) => saveTranslationConfig({ ...translationConfig, libreTranslateEndpoint: e.target.value })}
              />
            </Field>
          )}
        </div>
      </Panel>

      {/* AI Provider Configuration */}
      <Panel
        title={isAr ? 'إعدادات الذكاء الاصطناعي' : 'AI provider settings'}
        actions={
          <Switch
            checked={aiConfig.enabled}
            onChange={(e) => saveAIConfig({ ...aiConfig, enabled: e.target.checked })}
            label={isAr ? 'تفعيل' : 'Enabled'}
          />
        }
      >
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={isAr ? 'المزود' : 'Provider'}>
              <Select
                value={aiConfig.provider}
                onChange={(e) =>
                  saveAIConfig({
                    ...aiConfig,
                    provider: e.target.value as 'gemini' | 'openai-compatible',
                    model: e.target.value === 'gemini' ? 'gemini-helium' : 'gpt-4o-mini',
                  })
                }
              >
                <option value="gemini">Google Gemini (Server-managed)</option>
                <option value="openai-compatible">OpenAI-compatible endpoint</option>
              </Select>
            </Field>
            <Field label={isAr ? 'النموذج' : 'Model'}>
              <Input
                type="text"
                value={aiConfig.model}
                onChange={(e) => saveAIConfig({ ...aiConfig, model: e.target.value })}
                className="font-mono-data"
              />
            </Field>
          </div>

          {aiConfig.provider === 'gemini' ? (
            <div className="space-y-3">
              <Alert tone="info">
                {isAr
                  ? 'يتم تشغيل طلبات Gemini عبر الخادم تلقائياً لكل مستخدم دون الحاجة لإدخال مفتاح API في المتصفح.'
                  : 'Gemini requests run on the server automatically for everyone who opens the app — no browser API key is required.'}
              </Alert>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleTestAI}
                  loading={testingAI}
                >
                  {isAr ? 'اختبار الاتصال' : 'Test connection'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Alert tone="warn" icon={<AlertTriangle className="w-4 h-4 shrink-0" />}>
                {isAr
                  ? 'عند استخدام مزود خارجي متوافق مع OpenAI، يتم إرسال المفتاح مباشرة من المتصفح إلى ذلك المزود ويُحفظ في sessionStorage افتراضياً.'
                  : 'Custom OpenAI-compatible requests go directly from your browser to the endpoint you enter. Keys are kept in session storage by default and never logged.'}
              </Alert>

              <Field label="Chat Completions Endpoint URL">
                <Input
                  type="url"
                  placeholder="https://api.openai.com/v1/chat/completions"
                  value={aiConfig.endpoint}
                  onChange={(e) => saveAIConfig({ ...aiConfig, endpoint: e.target.value })}
                />
              </Field>

              <Field label={isAr ? 'مفتاح API' : 'API Key'}>
                <Input
                  type="password"
                  autoComplete="off"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Enter your own API key…"
                  className="font-mono-data"
                />
              </Field>

              <Check
                checked={persistWarningAck}
                onChange={(e) => setPersistWarningAck(e.target.checked)}
                label={
                  isAr
                    ? 'أوافق على حفظ المفتاح محلياً في المتصفح (localStorage) عبر الجلسات. أدرك أن التخزين في المتصفح ليس خزنة مشفرة.'
                    : 'Optionally persist my key in localStorage across browser sessions (I understand browser storage is not completely secure).'
                }
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <Button type="button" variant="primary" size="sm" onClick={handleSaveAI}>
                  {isAr ? 'حفظ الإعدادات' : 'Save key'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleTestAI}
                  loading={testingAI}
                  disabled={!apiKeyInput.trim()}
                >
                  {isAr ? 'اختبار الاتصال' : 'Test connection'}
                </Button>
                <Button
                  type="button"
                  variant="ghost-danger"
                  size="sm"
                  onClick={() => {
                    setApiKeyInput('');
                    saveAIApiKey('', false);
                    saveAIConfig({ ...aiConfig, enabled: false, persistLocally: false });
                    setPersistWarningAck(false);
                    pushToast(isAr ? 'تم حذف المفتاح.' : 'API key removed.', 'info');
                  }}
                >
                  {isAr ? 'حذف المفتاح' : 'Remove credentials'}
                </Button>
              </div>
            </div>
          )}
          {testResult && <p className="text-xs font-mono-data text-[var(--ink-secondary)]">{testResult}</p>}
        </div>
      </Panel>

      {/* Local Data Management */}
      <Panel
        title={isAr ? 'البيانات المحلية والنسخ الاحتياطي' : 'Local data & backups'}
        actions={
          storageInfo ? (
            <Badge tone="mute">
              {fmtMB(storageInfo.usedBytes)} / {fmtMB(storageInfo.quotaBytes)}
            </Badge>
          ) : undefined
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصدير JSON (12 جدولاً)' : 'Export JSON (12 tables)'}</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="w-3.5 h-3.5" />
              <span>{isAr ? 'استيراد JSON' : 'Import JSON'}</span>
            </Button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
            <Button type="button" variant="ghost-danger" size="sm" onClick={() => setConfirmClear(true)}>
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'حذف جميع البيانات' : 'Delete all local data'}</span>
            </Button>
          </div>

          {backupError && (
            <Alert tone="bad">
              <div className="w-full space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-xs">{backupError.message}</p>
                  <button type="button" onClick={() => setBackupError(null)} aria-label="Dismiss error" className="cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {backupError.details.length > 0 && (
                  <ul className="list-disc ps-4 space-y-0.5 opacity-90">
                    {backupError.details.map((d, idx) => (
                      <li key={idx} className="font-mono-data text-[11px]">{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Alert>
          )}

          {backupPreview && (
            <Glass inner className="rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--ink)]">
                    {isAr ? 'معاينة النسخة الاحتياطية قبل الاستيراد' : 'Backup preview'}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5 font-mono-data">
                    v{backupPreview.schemaVersion} · {backupPreview.exportedAt.slice(0, 10)} · {backupPreview.totalIncoming} records ({backupPreview.totalDuplicates} matching existing)
                  </p>
                </div>
                <button type="button" onClick={resetImportState} aria-label="Cancel import preview" className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(backupPreview.migratedFromVersion === 1 || backupPreview.archivedDuringMigration > 0) && (
                <Alert tone="info">
                  <p className="text-xs leading-relaxed">
                    {isAr
                      ? `تم تحويل نسخة قديمة (v1) بأمان. سيتم أرشفة ${backupPreview.archivedDuringMigration} من السجلات الإنجليزية القديمة داخل الأرشيف المحلي دون حذفها.`
                      : `Legacy v1 backup detected and migrated safely. ${backupPreview.archivedDuringMigration} retired English-track record(s) will be preserved explicitly in the legacy archive — nothing is silently dropped.`}
                  </p>
                </Alert>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {BACKUP_TABLE_KEYS.map((key) => {
                  const stat = backupPreview.tables[key];
                  return (
                    <div key={key} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                      <p className="text-[var(--ink-muted)] truncate">{tableLabels[key]}</p>
                      <p className="font-mono-data font-semibold text-[var(--ink)] mt-0.5">
                        {stat.incoming}
                        {stat.duplicates > 0 ? (
                          <span className="text-[11px] font-normal text-[var(--warning)] ms-1">
                            ({stat.duplicates} dup)
                          </span>
                        ) : null}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                <Radio
                  name="import-mode"
                  checked={importMode === 'merge'}
                  onChange={() => { setImportMode('merge'); setConfirmReplace(false); }}
                  label={isAr ? 'دمج مع البيانات الحالية (موصى به)' : 'Merge with existing data (recommended)'}
                />
                <Radio
                  name="import-mode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  label={isAr ? 'استبدال جميع البيانات' : 'Replace all local data'}
                />
              </div>

              {importMode === 'replace' && (
                <Alert tone="bad">
                  <Check
                    checked={confirmReplace}
                    onChange={(e) => setConfirmReplace(e.target.checked)}
                    label={
                      isAr
                        ? 'أفهم أن خيار الاستبدال سيمسح جميع الجداول الحالية (12 جدولاً) ويستبدلها بهذه النسخة بشكل ذرّي.'
                        : 'I confirm that replacing will clear all 12 local tables and substitute this backup atomically.'
                    }
                  />
                </Alert>
              )}

              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={resetImportState}>
                  {copy.common.cancel}
                </Button>
                <Button
                  type="button"
                  variant={importMode === 'replace' ? 'danger' : 'primary'}
                  size="sm"
                  loading={importing}
                  disabled={importMode === 'replace' && !confirmReplace}
                  onClick={executeImport}
                >
                  {importMode === 'replace'
                    ? isAr ? 'تأكيد الاستبدال' : 'Confirm Replace'
                    : isAr ? 'تنفيذ الدمج' : 'Apply Merge'}
                </Button>
              </div>
            </Glass>
          )}

          {importReport && (
            <Alert tone="ok" icon={<CheckCircle2 className="w-4 h-4 shrink-0" />}>
              <div className="text-xs space-y-0.5">
                <p className="font-semibold">
                  {isAr ? 'تقرير الاستيراد' : `Import complete (${importReport.mode})`}
                </p>
                <p className="font-mono-data opacity-90">
                  +{importReport.totalInserted} inserted · {importReport.totalUpdated} updated · {importReport.totalSkippedDuplicates} duplicates skipped
                  {importReport.archivedDuringMigration > 0 ? ` · ${importReport.archivedDuringMigration} archived` : ''}
                </p>
              </div>
            </Alert>
          )}

          {confirmClear && (
            <Alert tone="bad">
              <div className="w-full flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium">
                  {isAr ? 'سيتم حذف جميع الدروس المكتملة والمفردات والإعدادات نهائياً من هذا الجهاز.' : 'This permanently clears all progress, vocabulary, archive, and keys on this device.'}
                </p>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmClear(false)}>
                    {copy.common.cancel}
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={handleClearAll}>
                    {isAr ? 'تأكيد الحذف' : 'Confirm Delete'}
                  </Button>
                </div>
              </div>
            </Alert>
          )}
        </div>
      </Panel>

      {/* Transparent Read-Only Legacy English-Track Archive (shown only if records exist) */}
      {legacyArchive.length > 0 && (
        <Panel
          title={isAr ? 'الأرشيف القديم لمسار الإنجليزية' : 'Archived English-track records'}
          actions={<Badge tone="mute">{legacyArchive.length} saved</Badge>}
        >
          <div className="space-y-3">
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed flex items-start gap-2">
              <Archive className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ink-muted)]" />
              <span>
                {isAr
                  ? 'تم الاحتفاظ بسجلاتك القديمة من مسار تعلم الإنجليزية هنا للقراءة والتصدير فقط دون حذفها تلقائياً.'
                  : 'Retired English-track records migrated from an earlier version are preserved here read-only so no learner data is ever silently lost.'}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(archiveSummary).map(([kind, count]) => (
                <Badge key={kind} tone="info">
                  {kind}: {count}
                </Badge>
              ))}
            </div>
            <div>
              <Button type="button" variant="secondary" size="sm" onClick={handleExportLegacyArchive}>
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? 'تصدير الأرشيف JSON' : 'Export archive JSON'}</span>
              </Button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
};
