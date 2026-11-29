"use client";

import { useEffect, useState } from "react";
import { masterService } from "@/services/master";
import { useSettings } from "@/hook/use-settings";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const MasseusesCarousel = () => {
  const { language } = useSettings();
  const [masseuses, setMasseuses] = useState<any[]>([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    masterService
      .list({
        lang: language?.locale,
        perPage: 8,
        column: "r_avg",
        sort: "desc",
      })
      .then((res) => {
        setMasseuses(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;

  const EmptyState = <>No masseuses found. Please check back later.</>;
  const ErrorState = <>Failed to load masseuses. Please try again later.</>;

  /** Format a raw amount as Nigerian Naira, e.g. 15000 → "₦15,000" */
  const naira = (value: unknown): string => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
  };

  return (
    <MobileDiscoveryCarousel
      title="Masseuses"
      subtitle="Book professional massage therapists"
      items={masseuses}
      imageField="img"
      titleField={(item: any) =>
        item.full_name || [item.firstname, item.lastname].filter(Boolean).join(" ") || "Masseuse"
      }
      priceField={(item: any) => naira(item.service_min_price ?? item.min_price)}
      ratingField="r_avg"
      reviewCountField="r_count"
      hrefField="id"
      hrefPrefix="/masters/"
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/search?category_id=masseuse"
    />
  );
};

export default MasseusesCarousel;
