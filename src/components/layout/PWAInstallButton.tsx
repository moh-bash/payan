import React, { useState } from 'react';
import { Button, Glass } from '@insiyab/react';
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
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={install}
        className={`whitespace-nowrap ${className}`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{uiLang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setShowIOSGuide(true)}
          className={`whitespace-nowrap ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{uiLang === 'ar' ? 'تثبيت على iOS' : 'Install on iOS'}</span>
        </Button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Glass className="w-full max-w-sm rounded-2xl p-6 shadow-xl">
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
              <Button
                type="button"
                variant="primary"
                full
                onClick={() => setShowIOSGuide(false)}
                className="mt-4"
              >
                {uiLang === 'ar' ? 'إغلاق' : 'Close'}
              </Button>
            </Glass>
          </div>
        )}
      </>
    );
  }

  return null;
};
