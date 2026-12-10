"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StatCard } from "@/components/design-system/stat-card";
import { providerService } from "@/services/provider";
import { providerServiceService } from "@/services/service";
import { useSettings } from "@/hook/use-settings";
import { useAuth } from "@/hook/use-auth";
import { error } from "@/components/alert";
import Image from "next/image";
import Link from "next/link";

interface ShopProfile {
  id?: number;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  provider_type?: string;
  provider_type_label?: string;
  shop?: {
    id?: number;
    slug?: string;
    translation?: { title: string; description?: string; address?: string } | null;
    logo?: string | null;
    background_img?: string | null;
    shop_type?: string | null;
    shop_type_label?: string | null;
    status?: string | null;
    open?: boolean | null;
    verify?: number | null;
    r_avg?: number | null;
    r_count?: number | null;
    phone?: string | null;
    delivery_time?: string | null;
  } | null;
  active?: boolean;
}

const iconCards = [
  {
    label: "today.appointments",
    subtitle: "appointments",
    valuePath: "today_count",
    color: "bg-blue-50 text-blue-600",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    label: "pending.bookings",
    subtitle: "bookings",
    valuePath: "pending_count",
    color: "bg-amber-50 text-amber-600",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    label: "completed.bookings",
    subtitle: "bookings",
    valuePath: "completed_count",
    color: "bg-emerald-50 text-emerald-600",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  },
  {
    label: "revenue",
    subtitle: "earnings",
    valuePath: "total_earnings",
    color: "bg-purple-50 text-purple-600",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 010 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    ),
  },
];

export const ShopDashboard = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const { logOut } = useAuth();
  const [stats, setStats] = useState<Record<string, unknown>>({});
  const [profile, setProfile] = useState<ShopProfile | null>(null);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const statsRes = await providerService.statistics({ lang: language?.locale });
        if (!cancelled) setStats(statsRes?.data?.statistics || {});
      } catch (statsErr) {
        if (!cancelled) error(statsErr instanceof Error ? statsErr.message : "Failed to load statistics");
      }

      try {
        const profileRes = await providerService.profile();
        if (!cancelled) setProfile(profileRes?.data || null);
      } catch (profileErr) {
        if (!cancelled) error(profileErr instanceof Error ? profileErr.message : "Failed to load profile");
      }

      try {
        const servicesRes = await providerServiceService.list({ lang: language?.locale, perPage: 20 });
        if (!cancelled) setServices(servicesRes?.data || []);
      } catch (servicesErr) {
        if (!cancelled) error(servicesErr instanceof Error ? servicesErr.message : "Failed to load services");
      }

      if (!cancelled) setLoading(false);
    };

    loadData();

    return () => { cancelled = true; };
  }, [language?.locale]);

  const shop = profile?.shop;
  const isOpen = shop?.open !== false && shop?.status === "approved";
  const isVerified = shop?.verify === 1;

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
      <header className="px-4 py-4 bg-white border-b border-border-soft sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="text-text-muted">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-head-md font-serif font-bold text-text-heading">{t("shop.dashboard")}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/provider/services" className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-warm-800 text-warm-800 text-xs font-medium hover:bg-warm-800 hover:text-white transition-colors">
              <span>{t("manage.services")}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link href="/shop/settings" className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-warm-800 text-warm-800 text-xs font-medium hover:bg-warm-800 hover:text-white transition-colors">
              <span>{t("shop.settings")}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5">
                <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </Link>
            <Link href="/shop/dashboard/staff" className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-warm-800 text-warm-800 text-xs font-medium hover:bg-warm-800 hover:text-white transition-colors">
              <span>{t("manage.staff")}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </Link>
            <Link href="/shop/stories" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-medium hover:opacity-90 transition-opacity">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
              </svg>
              <span>{t("add.story")}</span>
            </Link>
            <button
              type="button"
              onClick={() => logOut()}
              title={t("logout")}
              aria-label={t("logout")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 bg-red-50 text-xs font-medium hover:bg-red-100 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span className="hidden sm:inline">{t("logout")}</span>
            </button>
            {shop?.logo && (
              <Image src={shop.logo} alt={shop?.translation?.title || "Shop"} width={40} height={40} className="rounded-full object-cover border-2 border-white" />
            )}
            <div className="hidden md:flex flex-col items-end">
              <p className="text-head-sm font-bold text-text-heading">{shop?.translation?.title || t("shop.business")}</p>
              <div className="flex items-center gap-1 text-xs">
                {isVerified && (
                  <span className="flex items-center gap-1 text-emerald-600 font-medium">
                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 001.89 0l2.5-2.5a1 1 0 00-1.414-1.414L11 9.586l-3-3z" /></svg>
                    Verified
                  </span>
                )}
                {shop?.shop_type_label && (
                  <span className="px-2 py-0.5 rounded bg-surface-muted text-text-muted text-[10px] font-medium">{shop.shop_type_label}</span>
                )}
              </div>
              <p className="text-caption text-text-muted">{shop?.translation?.description || ""}</p>
              {shop?.slug && (
                <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl border border-primary/20 bg-primary/5 text-xs text-primary">
                  <span className="font-medium">{t("shop.public.url")}</span>
                  <Link
                    href={`/shops/${shop.slug}`}
                    className="text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    /shops/{shop.slug}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {shop && (
        <div className="px-4 py-3 bg-white border-b border-border-soft">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className={`text-text-heading font-medium ${isOpen ? "text-emerald-600" : "text-gray-600"}`}>{isOpen ? t("shop.open") : t("shop.closed")}</span>
            {shop?.r_avg && (
              <span className="flex items-center gap-1">
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 001.543.011l1.526-1.57a1 1 0 011.646 0l1.526 1.57a1 1 0 001.543-.011l1.07-3.292a1 1 0 011.646 0l1.526 1.57a1 1 0 001.646 0l1.526-1.57a1 1 0 011.646 0l1.526 1.57a1 1 0 001.543.011l1.07 3.292a1 1 0 01-1.315 1.139l-1.738 1.268a1 1 0 00-1.023 1.051l-0.398 2.128a1 1 0 01-1.543 0l-0.398-2.128a1 1 0 00-1.023-1.051l-1.738-1.268a1 1 0 01-1.315-1.139l1.07-3.292a1 1 0 00-.011-1.543l-1.526-1.57a1 1 0 00-1.543 0l-1.526 1.57a1 1 0 00-1.543-.011l-1.07-3.292a1 1 0 01-.011-1.543l1.526-1.57a1 1 0 00-.011 1.543l1.07 3.292a1 1 0 01-1.315 1.139l-1.738 1.268a1 1 0 00-1.023 1.051l-0.398 2.128a1 1 0 01-1.543 0l-0.398-2.128a1 1 0 00-1.023-1.051l-1.738-1.268a1 1 0 01-1.315-1.139l1.07-3.292a1 1 0 00-.011-1.543l-1.526-1.57a1 1 0 00-1.543 0z" /></svg>
                {Number(shop.r_avg).toFixed(1)}
              </span>
            )}
            <span className="text-text-muted">{t("reviews", { count: shop.r_count || 0 })}</span>
          </div>
        </div>
      )}

      <main className="p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {iconCards.map((card) => (
            <StatCard key={card.label} label={t(card.label)} value={Number(stats[card.valuePath]) || 0} subtitle={t(card.subtitle)} icon={card.icon} />
          ))}
        </div>

        {services.length > 0 && (
          <div className="px-4 py-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-head-md font-serif font-bold text-text-heading">{t("shop.services")}</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((s) => (
                <div key={s.id} className="rounded-xl p-4 border border-border-soft bg-white">
                  <h3 className="text-sm font-semibold text-text-heading">{s.translation?.title || "Service"}</h3>
                  <p className="text-xs text-text-muted">{s.translation?.description || ""}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-sm font-bold text-text-heading">{s.promotional_price ?? s.price}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded ${s.active ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-600"}`}>{s.active ? t("active") : t("inactive")}</span>
                  </div>
                  <p className="text-xs text-text-muted mt-2">⏱️ {s.interval} {t("minutes")}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ShopDashboard;

