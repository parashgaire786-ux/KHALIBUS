import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../i18n/LanguageContext';

export function PWAInstallButton({
  variant = 'navbar',
  alwaysShowHelp = false,
}: {
  variant?: 'navbar' | 'light' | 'drawer';
  alwaysShowHelp?: boolean;
}) {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideMode, setGuideMode] = useState<'ios' | 'browser' | null>(null);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS && !alwaysShowHelp) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setGuideMode('ios');
      return;
    }
    setGuideMode('browser');
  };

  const buttonNode = (() => {
    if (variant === 'drawer') {
      return (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl text-xs font-bold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.pwa.installBtn}</span>
          </span>
          <Smartphone className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
        </button>
      );
    }

    if (variant === 'light') {
      return (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.pwa.installShortBtn}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={t.pwa.installBtn}
        className="inline-flex items-center gap-1.5 px-3 h-10 text-xs font-bold text-white bg-red-800/90 hover:bg-red-900 border border-red-500/40 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{t.pwa.installBtn}</span>
        <span className="sm:hidden">{t.pwa.installShortBtn}</span>
      </button>
    );
  })();

  return (
    <>
      {buttonNode}

      {guideMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            guideMode === 'ios' ? t.pwa.iosGuideTitle : t.pwa.browserGuideTitle
          }
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  {guideMode === 'ios' ? (
                    <Share className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Download className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                  {guideMode === 'ios'
                    ? t.pwa.iosGuideTitle
                    : t.pwa.browserGuideTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label={t.pwa.closeBtn}
                className="w-8 h-8 rounded-full text-slate-500 hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl border border-slate-200 p-4">
              <p>
                {guideMode === 'ios' ? t.pwa.iosStep1 : t.pwa.browserStep1}
              </p>
              <p>
                {guideMode === 'ios' ? t.pwa.iosStep2 : t.pwa.browserStep2}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setGuideMode(null)}
              className="w-full h-11 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-bold text-white transition-colors cursor-pointer"
            >
              {t.pwa.closeBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
