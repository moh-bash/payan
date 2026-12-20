import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWA';
import { useAppStore } from '../../stores/useAppStore';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const uiLang = useAppStore((s) => s.profile?.nativeLanguage ?? 'en');
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap ${className}`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{uiLang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{uiLang === 'ar' ? 'تثبيت على iOS' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-lg">
              <h3 className="text-base font-semibold text-[var(--ink)]">
                {uiLang === 'ar' ? 'التثبيت على iPhone أو iPad' : 'Install on iPhone / iPad'}
              </h3>
              <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                {uiLang === 'ar' ? (
                  <>1. اضغط على زر <strong>المشاركة</strong> في شريط Safari.<br />2. اختر <strong>إضافة إلى الشاشة الرئيسية</strong>.</>
                ) : (
                  <>1. Tap the <strong>Share</strong> button in Safari.<br />2. Scroll down and tap <strong>Add to Home Screen</strong>.</>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium cursor-pointer"
              >
                {uiLang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
