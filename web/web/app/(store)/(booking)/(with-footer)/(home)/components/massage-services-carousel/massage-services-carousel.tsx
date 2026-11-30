"use client";

import { useEffect, useState } from "react";
import { serviceService } from "@/services/service";
import { useSettings } from "@/hook/use-settings";
import useAddressStore from "@/global-store/address";
import { MobileDiscoveryCarousel } from "../mobile-discovery-carousel";

export const MassageServicesCarousel = () => {
  const { language } = useSettings();
  const country = useAddressStore((state) => state.country);
  const city = useAddressStore((state) => state.city);
  const [services, setServices] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    serviceService
      .massageServicesList({
        lang: language?.locale,
        perPage: 12,
        column: "id",
        sort: "desc",
        city_id: city?.id,
        country_id: city?.id ? undefined : country?.id,
      })
      .then((res) => {
        const payload: any = (res as any)?.data;
        setServices(Array.isArray(payload) ? payload : payload?.data || []);
      })
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, [language?.locale, country?.id, city?.id]);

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
      EmptyState={EmptyState}
      ErrorState={ErrorState}
      seeAllHref="/massage/services"
    />
  );
};

export default MassageServicesCarousel;
