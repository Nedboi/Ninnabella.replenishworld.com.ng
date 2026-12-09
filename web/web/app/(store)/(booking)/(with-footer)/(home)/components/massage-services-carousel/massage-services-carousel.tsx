"use client";

import { useEffect, useState } from "react";
import { serviceService } from "@/services/service";
import { useSettings } from "@/hook/use-settings";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const MassageServicesCarousel = () => {
  const { language } = useSettings();
  const [services, setServices] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    serviceService
      .massageServicesList({
        lang: language?.locale,
        perPage: 12,
        column: "id",
        sort: "desc",
      })
      .then((res) => {
        const payload: any = (res as any)?.data;
        const list = Array.isArray(payload) ? payload : payload?.data || [];
        // eslint-disable-next-line no-console
        console.log("[NinnaBella API] massage-services/list ->", list.length, "of", payload?.total);
        setServices(list);
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("[NinnaBella API] massage-services/list FAILED:", err);
        setError(true);
        setServices([]);
      })
      .finally(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;
  const EmptyState = <>No massage services found in your area. Please check back later.</>;
  const ErrorState = <>Failed to load massage services. Please try again later.</>;

  const naira = (value: unknown): string => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
  };

  return (
    <MobileDiscoveryCarousel
      title="Massage Services"
      subtitle="Explore massage treatments available near you."
      items={services}
      imageField="img"
      titleField="title"
      subtitleField={(item: any) => item.shop?.translation?.title || ""}
      priceField={(item: any) => naira(item.price)}
      hrefField={(item: any) => `/massage/book/${item.id}`}
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={error ? ErrorState : EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/massage/services"
    />
  );
};

export default MassageServicesCarousel;
