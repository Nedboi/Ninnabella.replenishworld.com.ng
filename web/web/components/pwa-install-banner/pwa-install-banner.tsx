"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Versioned key: previous dismissals (old banner) don't hide the new banner.
const DISMISS_KEY = "pwa_banner_dismissed_v2";

const isiOS = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
  (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);

export const PwaInstallBanner = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    // Register service worker (site-wide: this component mounts in the root layout)
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // Already installed / standalone → don't show
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (isStandalone) return;

    // Dismissed before → don't show
    if (localStorage.getItem(DISMISS_KEY)) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const installedHandler = () => {
      setVisible(false);
      localStorage.setItem(DISMISS_KEY, "1");
    };
    window.addEventListener("appinstalled", installedHandler);

    // Show the custom banner shortly after landing. We don't wait for
    // beforeinstallprompt: Chrome only fires it after engagement heuristics
    // are met, which can mean the banner never appears for new visitors.
    // If the native prompt is available, the Install button uses it;
    // otherwise it expands manual instructions.
    const timer = setTimeout(() => {
      if (!localStorage.getItem(DISMISS_KEY)) {
        setVisible(true);
        if (isiOS()) setShowInstructions(true);
      }
    }, 3000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
      clearTimeout(timer);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferred) {
      // No native prompt (yet): show manual install instructions inline.
      setShowInstructions(true);
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    setDeferred(null);
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-20 z-[70] px-4 md:bottom-6">
      <div className="mx-auto max-w-3xl rounded-2xl border border-border-soft bg-white p-3 shadow-medium">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="Ninnabella" className="h-11 w-11 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-brand-ink">Install Ninnabella</p>
            <p className="truncate text-xs text-brand-muted">
              Add us to your home screen for quick access.
            </p>
          </div>
          <button
            onClick={handleInstall}
            className="shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
          >
            Install
          </button>
          <button onClick={dismiss} aria-label="Dismiss" className="shrink-0 text-text-muted">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        {showInstructions && !deferred && (
          <p className="mt-2 rounded-lg bg-surface-muted px-3 py-2 text-xs text-text-body">
            {isiOS()
              ? "On iPhone: tap the Share button, then Add to Home Screen."
              : "On Android/Chrome: open the browser menu (⋮), then tap Install app or Add to Home screen."}
          </p>
        )}
      </div>
    </div>
  );
};

export default PwaInstallBanner;
