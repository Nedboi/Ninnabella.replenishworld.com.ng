"use client";

import { useEffect, useState } from "react";
import { shopService } from "@/services/shop";
import { useSettings } from "@/hook/use-settings";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const SpaDirectoryCarousel = () => {
  const { language } = useSettings();
  const [spas, setSpas] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    // No city/country filter: the backend excludes shops without a matching
    // location row, which hid every spa when the city had no branch record.
    shopService
      .getAll({
        lang: language?.locale,
        perPage: 8,
        shop_type: "spa",
        column: "r_avg",
        sort: "desc",
        status: "approved",
      })
      .then((res) => {
        const list = res?.data || [];
        // eslint-disable-next-line no-console
        console.log("[NinnaBella API] spas ->", list.length);
        setSpas(list);
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("[NinnaBella API] spas FAILED:", err);
        setError(true);
        setSpas([]);
      })
      .finally(() => setLoading(false));
  }, [language?.locale]);

  const LoadingSkeleton = true;

  const EmptyState = <>No spas found in your area. Please check back later.</>;
  const ErrorState = <>We couldn&apos;t load spas right now. Please refresh the page.</>;

  /** Format a raw amount as Nigerian Naira, e.g. 15000 → "₦15,000" */
  const naira = (value: unknown): string => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
  };

  return (
    <MobileDiscoveryCarousel
      title="Spa"
      subtitle="Businesses near you"
      items={spas}
      imageField="background_img"
      titleField="translation.title"
      subtitleField="location.city.translation.title"
      priceField={(item: any) => naira(item.min_price)}
      ratingField="r_avg"
      reviewCountField="r_count"
      hrefField="slug"
      hrefPrefix="/shops/"
      renderCondition={(item) => item.status === "approved"}
      locationRow
      LoadingSkeleton={LoadingSkeleton}
      EmptyState={error ? ErrorState : EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/search?category_id=spa"
    />
  );
};

export default SpaDirectoryCarousel;
