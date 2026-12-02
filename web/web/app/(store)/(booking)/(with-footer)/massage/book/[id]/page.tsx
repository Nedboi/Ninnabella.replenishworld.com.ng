"use client";

import { useEffect, useState } from "react";
import { Translate } from "@/components/translate";
import { Button } from "@/components/button";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { serviceService } from "@/services/service";
import { checkoutService } from "@/services/checkout";
import Image from "next/image";
import Link from "next/link";
import { Service } from "@/types/service";

export const MassageBookingPage = ({ params }: { params: { id: string } }) => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const [service, setService] = useState<Service | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<number | null>(null);
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    serviceService
      .getById(params.id, { lang: language?.locale })
      .then((res) => {
        setService(res?.data || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id, language?.locale]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="animate-pulse rounded-full h-8 w-8 bg-gray-200 dark:bg-gray-700 mb-4" />
        <p className="text-sm text-text-muted">{t("loading")}</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <p className="text-sm text-text-muted">{t("service.not.found")}</p>
        <Link href="/massage" className="mt-4 text-primary text-sm">
          {t("back.to.massage")}
        </Link>
      </div>
    );
  }

  const effectivePrice = service.promotional_price ?? service.price;

  const handleBook = async () => {
    if (!date || !time) {
      // eslint-disable-next-line no-alert
      alert("Please select a date and time.");
      return;
    }
    try {
      const url = await checkoutService.initiate({
        amount: effectivePrice,
        model_type: "service",
        model_id: service.id,
        title: service.translation?.title || "Massage booking",
        service_master_id: selectedMaster ?? undefined,
        service_master_id: selectedMaster ?? undefined,
      });
      window.location.href = url;
    } catch (e: any) {
      // eslint-disable-next-line no-alert
      alert(e?.message || "Unable to start payment.");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="px-4 py-4 bg-surface border-b border-border-soft">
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
        <h1 className="font-semibold text-text-heading">{t("book.appointment")}</h1>
      </header>

      <section className="px-4 py-4">
        {/* Service Info */}
        <div className="rounded-xl p-4 border border-border-soft bg-surface mb-4">
          <div className="flex items-center gap-3">
            <Image
              src={service.img || "/img/massage/default.jpg"}
              alt={service.translation?.title || "Massage"}
              width={60}
              height={60}
              className="rounded-lg object-cover"
            />
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-semibold text-text-heading">
                {service.translation?.title || "Massage Service"}
              </h2>
              <p className="text-xs text-text-muted">{service.translation?.description || ""}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
            <span>
              ⏱️ {service.interval} {t("minutes")}
            </span>
            <span>•</span>
            <span>
              {service.delivery_location?.map((d) => t(`delivery.${d}`)).join(", ") ||
                t("delivery.studio")}
            </span>
          </div>
        </div>

        {/* Pricing */}
        <div className="rounded-xl p-4 border border-border-soft bg-surface mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-text-heading">{t("price")}</span>
            <span className="text-sm font-bold text-text-heading">
              ₦{effectivePrice.toLocaleString()}
              {service.promotional_price ? (
                <>
                  <span className="text-xs text-text-muted line-through ml-1">
                    ₦{service.price.toLocaleString()}
                  </span>
                  <span className="text-emerald-600 ml-1 text-[10px]">{t("promo")}</span>
                </>
              ) : null}
            </span>
          </div>
        </div>

        {/* Date Selection */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-muted mb-2">
            {t("select.date")}
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
              const d = new Date();
              d.setDate(d.getDate() + offset);
              const dateStr = d.toISOString().split("T")[0];
              const isSelected = date === dateStr;
              const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
              const dayNum = d.getDate();
              return (
                <button
                  key={dateStr}
                  onClick={() => setDate(dateStr)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg border text-xs min-w-[70px] ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border-soft bg-surface text-text-muted"
                  }`}
                >
                  <span>{dayName}</span>
                  <span className="font-semibold">{dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Selection */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-muted mb-2">
            {t("select.time")}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"].map(
              (slot) => {
                const isSelected = time === slot;
                return (
                  <button
                    key={slot}
                    onClick={() => setTime(slot)}
                    className={`py-2 rounded-lg text-xs border ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border-soft bg-surface text-text-muted"
                    }`}
                  >
                    {slot}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Select Masseuse */}
        {(service as any).service_masters?.length > 0 && (
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-brand-ink">
              Select your masseuse
            </label>
            <select
              value={selectedMaster ?? ""}
              onChange={(e) => setSelectedMaster(Number(e.target.value))}
              className="w-full rounded-2xl border border-gray-inputBorder bg-white px-4 py-3.5 text-sm"
            >
              <option value="">Choose a masseuse</option>
              {(service as any).service_masters.map((sm: any) => (
                <option key={sm.id} value={sm.master_id}>
                  {sm.master?.full_name || `Masseuse ${sm.master_id}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Booking Button */}
        <div className="mt-6">
          <Button
            size="large"
            fullWidth
            className="py-4 text-base"
            disabled={!date || !time}
            onClick={handleBook}
          >
            {t("confirm.booking")}
          </Button>
        </div>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-[60] bg-white dark:bg-dark border-t border-gray-link px-4 pb-4 pt-2">
        <div className="flex justify-around items-center h-10">
          <Link href="/" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9" />
            </svg>
            <span>{t("home")}</span>
          </Link>
          <Link href="/massage" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12.01" y2="12" />
              <polyline points="12 4 12 10 16 10" />
            </svg>
            <span>{t("massage.types")}</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <circle cx="12" cy="5" r="2" />
              <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9" />
            </svg>
            <span>{t("profile")}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default MassageBookingPage;
