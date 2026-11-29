"use client";

import { useEffect, useState } from "react";
import { shopService } from "@/services/shop";
import { useSettings } from "@/hook/use-settings";
import useAddressStore from "@/global-store/address";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const ShortletsCarousel = () => {
  const { language } = useSettings();
  const country = useAddressStore((state) => state.country);
  const city = useAddressStore((state) => state.city);
  const [shortlets, setShortlets] = useState<any[]>([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    shopService
      .getAll({
        lang: language?.locale,
        perPage: 8,
        shop_type: "shortlet",
        column: "r_avg",
        sort: "desc",
        city_id: city?.id,
        country_id: city?.id ? undefined : country?.id,
        status: "approved",
      })
      .then((res) => {
        setShortlets(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [language?.locale, country?.id, city?.id]);

  const LoadingSkeleton = true;
  const EmptyState = <>No shortlets found in your area. Please check back later.</>;
  const ErrorState = <>Failed to load shortlets. Please try again later.</>;

  const naira = (value: unknown): string => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? `₦${n.toLocaleString("en-US")}` : "";
  };

  return (
    <MobileDiscoveryCarousel
      title="Shortlets"
      subtitle="Apartments & short stays near you"
      items={shortlets}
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
      seeAllHref="/search?shop_type=shortlet"
    />
  );
};

export default ShortletsCarousel;
