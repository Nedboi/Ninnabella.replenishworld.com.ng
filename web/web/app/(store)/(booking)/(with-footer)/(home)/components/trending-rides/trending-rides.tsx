"use client";

import { useEffect, useState } from "react";
import { shopService } from "@/services/shop";
import { useSettings } from "@/hook/use-settings";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const TrendingRides = () => {
  const { language } = useSettings();
  const [rides, setRides] = useState<any[]>([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    shopService
      .getAll({
        lang: language?.locale,
        perPage: 8,
        shop_type: "taxi",
        column: "id",
        sort: "desc",
        status: "approved",
      })
      .then((res) => {
        setRides(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;

  const EmptyState = <>No taxis found. Please check back later.</>;
  const ErrorState = <>Failed to load taxis. Please try again later.</>;

  /** Format a raw amount as Nigerian Naira, e.g. 25000 → "₦25,000" */
  const naira = (value: unknown): string => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
  };

  /** Real vehicle image when usable, otherwise a deterministic bundled car photo. */
  const usable = (p?: string | null) => !!p && p !== "url.webp" && p !== "/url.webp";
  const vehicleImage = (item: any): string => {
    if (usable(item.background_img)) return item.background_img;
    if (usable(item.logo_img)) return item.logo_img;
    if (usable(item.img)) return item.img;
    const n = (Math.abs(Number(item.id)) % 12) + 1;
    return `/img/taxi/car-${n}.jpg`;
  };

  return (
    <MobileDiscoveryCarousel
      title="Trending Rides"
      subtitle="Available taxi services near you"
      items={rides}
      imageField={vehicleImage}
      titleField="translation.title"
      priceField={(item: any) => naira(item.min_price)}
      priceSuffix="/day"
      ratingField="r_avg"
      reviewCountField="r_count"
      hrefField={(item: any) =>
        `/taxi?car=${item.id}&title=${encodeURIComponent(item.translation?.title || "")}&price=${
          item.min_price || 0
        }`
      }
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/search?category_id=taxi"
    />
  );
};

export default TrendingRides;
