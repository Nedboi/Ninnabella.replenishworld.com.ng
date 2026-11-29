"use client";

import { useEffect, useState } from "react";
import { shopService } from "@/services/shop";
import { useSettings } from "@/hook/use-settings";
import useAddressStore from "@/global-store/address";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const SpaDirectoryCarousel = () => {
  const { language } = useSettings();
  const country = useAddressStore((state) => state.country);
  const city = useAddressStore((state) => state.city);
  const [spas, setSpas] = useState<any[]>([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    shopService
      .getAll({
        lang: language?.locale,
        perPage: 8,
        shop_type: "spa",
        column: "r_avg",
        sort: "desc",
        // Pass city_id when a city is selected (the backend adds "city_id IS NULL"
        // when only country_id is given, which would wrongly exclude city branches).
        city_id: city?.id,
        country_id: city?.id ? undefined : country?.id,
        status: "approved",
      })
      .then((res) => {
        setSpas(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [language?.locale, country?.id, city?.id]);

  const LoadingSkeleton = true;

  const EmptyState = <>No spas found in your area. Please check back later.</>;
  const ErrorState = <>Failed to load spas. Please try again later.</>;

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
      EmptyState={EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/search?category_id=spa"
    />
  );
};

export default SpaDirectoryCarousel;
