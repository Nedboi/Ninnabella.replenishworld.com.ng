"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { PremiumButton } from "@/components/design-system/premium-button";
import { StatCard } from "@/components/design-system/stat-card";
import { taxiDriverService, providerService } from "@/services/provider";
import { useSettings } from "@/hook/use-settings";
import Image from "next/image";
import Link from "next/link";

export const TaxiDashboard = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const [stats, setStats] = useState<Record<string, unknown>>({});
  const [taxiDriver, setTaxiDriver] = useState<any>(null);
  const [rideRequests, setRideRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    providerService.statistics({ lang: language?.locale }).then((res) => {
      setStats(res?.data?.statistics || {});
    });
    taxiDriverService.show().then((res) => {
      const data = res?.data || {};
      setTaxiDriver(data.taxi_driver);
      setIsOnline(data.taxi_driver?.availability_status === "online");
      setLoading(false);
    });
    taxiDriverService.rideRequests().then((res) => {
      setRideRequests(res?.data || []);
    });
  }, [language?.locale]);

  const toggleOnline = async () => {
    try {
      await taxiDriverService.setOnline();
      setIsOnline(!isOnline);
    } catch (e) {
      // Error handled by fetcher
    }
  };

  const statCards = [
    {
      label: t("online.status"),
      value: isOnline ? t("online") : t("offline"),
      subtitle: t("availability"),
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
          className={isOnline ? "text-emerald-600" : "text-text-muted"}
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12.01" y2="12" />
          <polyline points="12 4 12 10 16 10" />
        </svg>
      ),
      color: isOnline ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-600",
    },
    {
      label: t("completed.trips"),
      value: Number(stats.completed_count) || 0,
      subtitle: t("trips"),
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
          <polyline points="17 18 23 12 17 6" />
          <rect x="1" y="4" width="18" height="14" rx="2" ry="2" />
        </svg>
      ),
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: t("pending.requests"),
      value: Number(stats.pending_count) || 0,
      subtitle: t("ride.requests"),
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
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 00-2-2H6a2 2 0 00-2 2v14a2 2 0 002 2h8a2 2 0 002-2z" />
        </svg>
      ),
      color: "bg-amber-50 text-amber-600",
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
              {t("taxi.driver.dashboard")}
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
              src={taxiDriver?.user?.img || ""}
              alt={taxiDriver?.user?.firstname || "Driver"}
              width={40}
              height={40}
              className="rounded-full object-cover border-2 border-white"
            />
            <div className="hidden md:flex flex-col items-end">
              <p className="text-head-sm font-bold text-text-heading">
                {taxiDriver?.user?.firstname} {taxiDriver?.user?.lastname}
              </p>
              <p className="text-caption text-text-muted">
                {taxiDriver?.vehicle_make} {taxiDriver?.vehicle_model}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between px-4">
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              isOnline ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-600"
            }`}
          >
            {isOnline ? t("driver.online") : t("driver.offline")}
          </span>
          <PremiumButton
            variant={isOnline ? "black" : "primary"}
            size="sm"
            className="px-4 py-2 text-xs font-semibold"
            onClick={toggleOnline}
          >
            {isOnline ? t("go.offline") : t("go.online")}
          </PremiumButton>
        </div>
      </header>

      {/* Stats */}
      <main className="p-4 space-y-4">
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

        {rideRequests.length > 0 && (
          <div className="bg-white border border-border-soft rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-text-heading mb-3">
              {t("pending.requests")}
            </h2>
            <ul className="space-y-2">
              {rideRequests.map((request) => (
                <li
                  key={request.id}
                  className="flex items-center justify-between rounded-xl bg-surface-muted px-3 py-2 text-sm text-text-body"
                >
                  <span className="truncate">
                    {request.pickup_address || request.address || `#${request.id}`}
                  </span>
                  {request.distance != null && (
                    <span className="ml-3 shrink-0 text-xs text-text-muted">
                      {request.distance} km
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
};

export default TaxiDashboard;
