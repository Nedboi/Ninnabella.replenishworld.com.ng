"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StatCard } from "@/components/design-system/stat-card";
import { providerService } from "@/services/provider";
import useUserStore from "@/global-store/user";
import Image from "next/image";
import Link from "next/link";

export default function AgentDashboard() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const [stats, setStats] = useState<any>(null);
  const [, setLoading] = useState(true);

  useEffect(() => {
    providerService
      .statistics({ lang: "en" })
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: t("total.listings"), value: stats?.listings ?? 0, icon: "🏠" },
    { label: t("pending.bookings"), value: stats?.pending ?? 0, icon: "📅" },
    { label: t("completed.bookings"), value: stats?.completed ?? 0, icon: "✅" },
    { label: t("total.earnings"), value: stats?.earnings ?? 0, icon: "💰" },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white border-b border-border-soft px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-text-muted">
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
          </Link>
          <h1 className="text-lg font-bold text-text-heading">Agent Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/vendor/stories"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-medium"
          >
            <span>Add Story</span>
          </Link>
          <Link
            href="/provider/payout"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-soft text-text-body text-xs font-medium"
          >
            <span>Payout</span>
          </Link>
          <Image
            src={user?.img || "/img/image-load-failed.png"}
            alt="profile"
            width={36}
            height={36}
            className="rounded-full object-cover"
          />
        </div>
      </header>

      <main className="p-4 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              value={card.value}
              icon={<span>{card.icon}</span>}
            />
          ))}
        </div>

        <div className="bg-white border border-border-soft rounded-2xl p-6 shadow-soft">
          <h2 className="text-base font-semibold text-text-heading mb-2">Your Shortlets</h2>
          <p className="text-sm text-text-muted mb-4">
            List your shortlet apartments and set prices per night. Guests book and pay via the
            platform.
          </p>
          <Link
            href="/be-seller"
            className="inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            Add a Shortlet
          </Link>
        </div>
      </main>
    </div>
  );
}
