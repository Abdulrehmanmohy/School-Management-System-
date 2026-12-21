import { Download, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-1.5 rounded-md font-label text-label-md transition-colors duration-state-change ease-state-change ${
          compact
            ? 'px-2.5 py-1.5 bg-surface/15 text-on-primary border border-on-primary/25 hover:bg-surface/25'
            : 'px-3 py-1.5 bg-primary text-on-primary hover:bg-primary-hover shadow-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md font-label text-label-md transition-colors duration-state-change ease-state-change ${
            compact
              ? 'px-2.5 py-1.5 bg-surface/15 text-on-primary border border-on-primary/25 hover:bg-surface/25'
              : 'px-3 py-1.5 bg-surface border border-outline-variant text-on-surface hover:bg-surface-container'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-sm rounded-card bg-surface border border-outline-variant p-gutter-lg shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)]">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-headline text-title-lg text-on-surface">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-3 font-body text-body-md text-on-surface-variant leading-relaxed">
                1. Tap the <strong>Share</strong> button in your Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-md bg-primary text-on-primary py-2 font-label text-label-md hover:bg-primary-hover"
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
