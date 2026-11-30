"use client";

import { useEffect, useState } from "react";
import { Translate } from "@/components/translate";
import { Button } from "@/components/button";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { serviceService } from "@/services/service";
import useAddressStore from "@/global-store/address";
import Image from "next/image";
import Link from "next/link";
import { Service } from "@/types/service";

interface ServiceCard {
  id: number;
  title: string;
  description: string;
  price: number;
  promotionalPrice: number | null;
  interval: number;
  providerName: string;
  providerType: "spa" | "independent";
  image: string;
  rating: number;
  deliveryLocation: string[];
  location: string;
}

export const MassageServicesPage = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const country = useAddressStore((state) => state.country);
  const city = useAddressStore((state) => state.city);
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<{
    location: string;
    priceRange: string;
    rating: string;
    delivery: string;
  }>({
    location: "all",
    priceRange: "all",
    rating: "all",
    delivery: "all",
  });

  useEffect(() => {
    loadServices();
  }, [language?.locale, country?.id, city?.id, filter]);

  async function loadServices() {
    setLoading(true);
    try {
      const res = await serviceService.massageServicesList({
        lang: language?.locale,
        perPage: 20,
        region_id: country?.region_id,
        country_id: country?.id,
        city_id: city?.id,
      });
      const payload: any = (res as any)?.data;
      const data: Service[] = Array.isArray(payload) ? payload : payload?.data || [];
      setServices(
        data.map((s: Service) => ({
          id: s.id,
          title: s.translation?.title || "Massage Service",
          description: s.translation?.description || "",
          price: s.promotional_price ?? s.price,
          promotionalPrice: s.promotional_price ?? null,
          interval: s.interval,
          providerName: "Massage Provider",
          providerType: "spa",
          image: s.img || "/img/massage/default.jpg",
          rating: 4.8,
          deliveryLocation: s.delivery_location || [],
          location: "",
        }))
      );
    } catch (e) {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredServices = services.filter((s) => {
    if (filter.location !== "all" && s.location !== filter.location) return false;
    if (filter.rating !== "all" && s.rating < parseFloat(filter.rating)) return false;
    if (filter.delivery !== "all" && !s.deliveryLocation.includes(filter.delivery)) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="animate-pulse rounded-full h-8 w-8 bg-gray-200 dark:bg-gray-700 mb-4" />
        <p className="text-sm text-text-muted">{t("loading")}</p>
      </div>
    );
  }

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
        <h1 className="font-semibold text-text-heading">{t("book.massage")}</h1>
      </header>

      <section className="px-4 py-4">
        {/* Filters */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted">{t("filter.location")}</span>
            <select
              value={filter.location}
              onChange={(e) => setFilter({ ...filter, location: e.target.value })}
              className="text-xs bg-surface border border-border-soft rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
            >
              <option value="all">{t("all.locations")}</option>
              <option value="Lagos">{t("city.lagos")}</option>
              <option value="Abuja">{t("city.abuja")}</option>
              <option value="Port Harcourt">{t("city.port-harcourt")}</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted">{t("filter.price")}</span>
            <select
              value={filter.priceRange}
              onChange={(e) => setFilter({ ...filter, priceRange: e.target.value })}
              className="text-xs bg-surface border border-border-soft rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
            >
              <option value="all">{t("all.prices")}</option>
              <option value="0-5000">{t("price.under5000")}</option>
              <option value="5000-10000">{t("price.5000-10000")}</option>
              <option value="10000-above">{t("price.above10000")}</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted">{t("filter.rating")}</span>
            <select
              value={filter.rating}
              onChange={(e) => setFilter({ ...filter, rating: e.target.value })}
              className="text-xs bg-surface border border-border-soft rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
            >
              <option value="all">{t("all.ratings")}</option>
              <option value="4">{t("rating.4plus")}</option>
              <option value="4.5">{t("rating.45plus")}</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted">{t("filter.delivery")}</span>
            <select
              value={filter.delivery}
              onChange={(e) => setFilter({ ...filter, delivery: e.target.value })}
              className="text-xs bg-surface border border-border-soft rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
            >
              <option value="all">{t("all.delivery")}</option>
              <option value="studio">{t("delivery.studio")}</option>
              <option value="branch">{t("delivery.branch")}</option>
              <option value="home">{t("delivery.home")}</option>
              <option value="hotel">{t("delivery.hotel")}</option>
            </select>
          </div>
        </div>

        {/* Services List */}
        <div className="space-y-3">
          {filteredServices.length === 0 ? (
            <div className="rounded-xl p-8 border border-dashed border-border-soft bg-surface/50 text-center">
              <p className="text-sm text-text-muted">{t("no.services.found")}</p>
            </div>
          ) : (
            filteredServices.map((service) => (
              <Link key={service.id} href={`/massage/book/${service.id}`} className="group block">
                <div className="rounded-xl p-4 border border-border-soft bg-surface hover:shadow-medium transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-text-heading">{service.title}</h3>
                      <p className="text-xs text-text-muted">{service.description}</p>
                    </div>
                    <span className="text-xs font-bold text-text-heading">
                      ₦{service.price.toLocaleString()}
                      {service.promotionalPrice ? (
                        <>
                          <span className="text-xs text-text-muted line-through ml-1">
                            ₦{service.price.toLocaleString()}
                          </span>
                          <span className="text-emerald-600 ml-1">Promo</span>
                        </>
                      ) : null}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <Image
                      src={service.image}
                      alt={service.title}
                      width={40}
                      height={40}
                      className="rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-text-heading truncate">
                        {service.providerName}
                      </p>
                      <p className="text-[10px] text-text-muted">
                        {service.providerType === "spa"
                          ? t("provider.spa")
                          : t("provider.independent")}
                        {service.location ? ` • ${service.location}` : ""}
                      </p>
                    </div>
                    <span className="text-xs text-amber-600">⭐ {service.rating}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted mb-2">
                    <span>{service.interval} min</span>
                    <span>•</span>
                    <span>
                      {service.deliveryLocation.map((d) => t(`delivery.${d}`)).join(", ")}
                    </span>
                  </div>
                  <Button
                    size="small"
                    color="primary"
                    className="w-full h-9 px-3 text-xs font-semibold"
                  >
                    {t("book.now")}
                  </Button>
                </div>
              </Link>
            ))
          )}
        </div>

        {filteredServices.length > 0 && (
          <p className="text-xs text-text-muted mt-4 text-center">
            {t("services.found", { count: filteredServices.length })}
          </p>
        )}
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

export default MassageServicesPage;
