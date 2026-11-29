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

  useEffect(() => {
    serviceService
      .massageServices({
        lang: language?.locale,
        perPage: 8,
      })
      .then((res) => {
        setServices(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;
  const EmptyState = <>No spa services found. Please check back later.</>;
  const ErrorState = <>Failed to load services. Please try again later.</>;

  return (
    <MobileDiscoveryCarousel
      title="Spa Services"
      subtitle="Discover trusted spa treatments near you"
      items={services}
      imageField="img"
      titleField="translation.title"
      subtitleField="category.translation.title"
      priceField={(item: any) => naira(item.price)}
      ratingField="r_avg"
      reviewCountField="r_count"
      hrefField={(item: any) => `/massage/book/${item.id}`}
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/massage/services"
    />
  );
};

export default SpaServicesCarousel;
