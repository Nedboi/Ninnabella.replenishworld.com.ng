"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StatCard } from "@/components/design-system/stat-card";
import { providerService } from "@/services/provider";
import { useSettings } from "@/hook/use-settings";
import Image from "next/image";
import Link from "next/link";

export const MasseuseDashboard = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const [stats, setStats] = useState<Record<string, unknown>>({});
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    providerService.statistics({ lang: language?.locale }).then((res) => {
      setStats(res?.data?.statistics || {});
      setLoading(false);
    });
    providerService.profile().then((res) => {
      setProfile(res?.data || null);
    });
  }, [language?.locale]);

  const statCards = [
    {
      label: t("today.appointments"),
      value: Number(stats.today_count) || 0,
      subtitle: t("appointments"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: t("pending.bookings"),
      value: Number(stats.pending_count) || 0,
      subtitle: t("bookings"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: t("completed.bookings"),
      value: Number(stats.completed_count) || 0,
      subtitle: t("bookings"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: t("earnings"),
      value: Number(stats.total_earnings) || 0,
      subtitle: t("total.earnings"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 010 7h5a3.5 3.5 0 010 7H6" />
        </svg>
      ),
      color: "bg-purple-50 text-purple-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="animate-pulse rounded-full h-8 w-8 bg-surface-muted mb-4" />
        <p className="text-body-sm text-text-muted">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="px-4 py-4 bg-white border-b border-border-soft sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="text-text-muted">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-head-md font-serif font-bold text-text-heading">
              {t("masseuse.dashboard")}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/provider/services"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-soft text-text-body text-xs font-medium hover:bg-surface-muted transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <circle cx="3.5" cy="6" r="1.5" />
                <circle cx="3.5" cy="12" r="1.5" />
                <circle cx="3.5" cy="18" r="1.5" />
              </svg>
              <span>Services</span>
            </Link>
            <Link
              href="/provider/payout"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-soft text-text-body text-xs font-medium hover:bg-surface-muted transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
              <span>Payout</span>
            </Link>
            <Link
              href="/vendor/stories"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>Add Story</span>
            </Link>
            <Image
              src={profile?.user?.img || ""}
              alt={profile?.user?.firstname || "Masseuse"}
              width={40}
              height={40}
              className="rounded-full object-cover border-2 border-white"
            />
            <div className="hidden md:flex flex-col items-end">
              <p className="text-head-sm font-bold text-text-heading">
                {profile?.user?.firstname} {profile?.user?.lastname}
              </p>
              <p className="text-caption text-text-muted">{t("independent.masseuse")}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Stats */}
      <main className="p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              value={card.value}
              subtitle={card.subtitle}
              icon={card.icon}
            />
          ))}
        </div>
        {/* Quick Navigation */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <Link href="/provider/stories" className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-soft bg-white hover:bg-surface-muted transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="text-xs font-medium text-text-body">Stories</span>
          </Link>
          <Link href="/provider/bookings" className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-soft bg-white hover:bg-surface-muted transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="text-xs font-medium text-text-body">Bookings</span>
          </Link>
          <Link href="/provider/earnings" className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-soft bg-white hover:bg-surface-muted transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 010 7h5a3.5 3.5 0 010 7H6" />
            </svg>
            <span className="text-xs font-medium text-text-body">Earnings</span>
          </Link>
          <Link href="/settings/profile" className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-soft bg-white hover:bg-surface-muted transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className="text-xs font-medium text-text-body">Profile</span>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default MasseuseDashboard;
