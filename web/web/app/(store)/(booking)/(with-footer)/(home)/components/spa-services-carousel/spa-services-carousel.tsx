"use client";

import { useEffect, useState } from "react";
import { serviceService } from "@/services/service";
import { useSettings } from "@/hook/use-settings";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

/** Format a raw amount as Nigerian Naira, e.g. 15000 → "₦15,000" */
const naira = (value: unknown): string => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
};

export const SpaServicesCarousel = () => {
  const { language } = useSettings();
  const [services, setServices] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    // Confirmed endpoint. `all: 1` returns every accepted service; we then
    // keep only services whose shop is a spa business.
    serviceService
      .massageServicesList({
        lang: language?.locale,
        perPage: 40,
        all: 1,
        column: "id",
        sort: "desc",
      })
      .then((res) => {
        const payload: any = (res as any)?.data;
        const list: any[] = Array.isArray(payload) ? payload : payload?.data || [];
        const spaOnly = list.filter(
          (item) => !item?.shop?.shop_type || item.shop.shop_type === "spa"
        );
        // eslint-disable-next-line no-console
        console.log("[NinnaBella API] spa services ->", spaOnly.length, "of", list.length);
        setServices(spaOnly.slice(0, 8));
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("[NinnaBella API] spa services FAILED:", err);
        setError(true);
        setServices([]);
      })
      .finally(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;
  const EmptyState = <>No spa services found. Please check back later.</>;
  const ErrorState = <>We couldn&apos;t load spa services right now. Please refresh the page.</>;

  return (
    <MobileDiscoveryCarousel
      title="Spa Services"
      subtitle="Discover trusted spa treatments near you"
      items={services}
      imageField="img"
      titleField="title"
      subtitleField={(item: any) => item.shop?.translation?.title || ""}
      priceField={(item: any) => naira(item.price)}
      ratingField="r_avg"
      reviewCountField="r_count"
      hrefField={(item: any) => `/massage/book/${item.id}`}
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={error ? ErrorState : EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/massage/services"
    />
  );
};

export default SpaServicesCarousel;
