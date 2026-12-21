import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onDark?: boolean;
  showGuideFallback?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onDark = false,
  showGuideFallback = false,
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClasses = onDark
    ? 'bg-white/12 text-[#DCEEFF] hover:bg-white/20'
    : 'bg-[#DCEEFF] text-[#0A2342] hover:bg-[#CBE3FF]';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${buttonClasses} ${
          compact ? 'min-h-[40px] px-4 py-1.5 text-xs' : 'min-h-[44px] px-5 py-2 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS || showGuideFallback) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${buttonClasses} ${
            compact ? 'min-h-[40px] px-4 py-1.5 text-xs' : 'min-h-[44px] px-5 py-2 text-sm'
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isIOS ? 'Install on iOS' : 'Install as App'}</span>
        </button>

        {showGuideModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2342]/50 backdrop-blur-sm p-4"
          >
            <div className="card-float w-full max-w-md rounded-[28px] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="pwa-guide-title"
                    className="font-display text-lg font-bold text-[#111827] dark:text-white"
                  >
                    Install ShopTool
                  </h3>
                  <p className="mt-1 text-sm text-[#6B7280] dark:text-[#8DA2BA]">
                    Add to your home screen for instant offline UPI QR generation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Close install instructions"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F7FB] text-[#0A2342] hover:bg-[#DCEEFF] dark:bg-[#09182B] dark:text-[#DCEEFF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {isIOS ? (
                <ol className="mt-5 space-y-3 text-sm text-[#111827] dark:text-[#DCEEFF]">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      01.
                    </span>
                    <span>
                      Tap the{' '}
                      <strong className="inline-flex items-center gap-1">
                        <Share className="h-3.5 w-3.5" /> Share
                      </strong>{' '}
                      button in the Safari toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      02.
                    </span>
                    <span>
                      Scroll down and choose <strong>Add to Home Screen</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      03.
                    </span>
                    <span>
                      Tap <strong>Add</strong> to launch ShopTool like a native app, even offline.
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="mt-5 space-y-3 text-sm text-[#111827] dark:text-[#DCEEFF]">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      01.
                    </span>
                    <span>
                      Open the browser menu (three dots) or look for the install icon in the address bar.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      02.
                    </span>
                    <span>
                      Select <strong>Install ShopTool</strong> or <strong>Add to Home screen</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0A2342] dark:text-[#DCEEFF] mt-0.5">
                      03.
                    </span>
                    <span>
                      Your saved UPI ID, Dynamic QR generator, and Unit Calculator stay ready offline.
                    </span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="btn-navy-pill mt-6 w-full min-h-[48px] rounded-full px-4 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
