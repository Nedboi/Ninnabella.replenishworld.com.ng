"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "pwa_banner_dismissed";

export const PwaInstallBanner = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Register service worker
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
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // If the browser doesn't fire beforeinstallprompt (e.g. iOS), show a
    // fallback banner after a short delay so users still see it once.
    const fallback = setTimeout(() => {
      if (!localStorage.getItem(DISMISS_KEY)) setVisible(true);
    }, 4000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearTimeout(fallback);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferred) {
      // iOS / no prompt: show instructions
      // eslint-disable-next-line no-alert
      alert("To install: tap the Share button, then 'Add to Home Screen'.");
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
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-border-soft bg-white p-3 shadow-medium">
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
    </div>
  );
};

export default PwaInstallBanner;
