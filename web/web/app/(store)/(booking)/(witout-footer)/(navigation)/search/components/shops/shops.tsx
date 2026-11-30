"use client";

import { useTranslation } from "react-i18next";
import { Translate } from "@/components/translate";
import { useSettings } from "@/hook/use-settings";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { shopService } from "@/services/shop";
import { serviceService } from "@/services/service";
import useAddressStore from "@/global-store/address";
import { extractDataFromPagination } from "@/utils/extract-data";
import { PremiumServiceCard } from "@/components/design-system/premium-service-card";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { InfiniteLoader } from "@/components/infinite-loader";
import { IconButton } from "@/components/icon-button";
import FilterLineIcon from "remixicon-react/FilterLineIcon";
import Map2LineIcon from "remixicon-react/Map2LineIcon";
import dynamic from "next/dynamic";
import SearchIcon from "@/assets/icons/search";
import { useDebounce } from "@/hook/use-debounce";
import { SectionHeader } from "@/components/design-system/section-header";

const ErrorFallback = dynamic(() => import("@/components/error-fallback"));

interface FilterShopProps {
  onFilterButtonClick: () => void;
  onMapButtonClick: () => void;
}

export const Shops = ({ onFilterButtonClick, onMapButtonClick }: FilterShopProps) => {
  const { t } = useTranslation();
  const { language, settings } = useSettings();
  const searchParams = useSearchParams();
  const search = searchParams.get("search");
  const selectedCity = useAddressStore((s) => s.city);
  const hasQuery =
    !!search ||
    !!selectedCity?.id ||
    searchParams.has("category_id") ||
    searchParams.has("shop_type") ||
    searchParams.has("service_type");
  const debouncePriceFrom = useDebounce(searchParams.get("priceFrom") || undefined, 500);
  const debouncePriceTo = useDebounce(searchParams.get("priceTo") || undefined, 500);

  const {
    data: shops,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(
    [
      "shops",
      language?.locale,
      searchParams.get("longitude"),
      searchParams.get("latitude"),
      searchParams.get("order_by"),
      debouncePriceFrom,
      debouncePriceTo,
      searchParams.get("column"),
      searchParams.get("sort"),
      searchParams.get("category_id"),
      searchParams.getAll("take"),
      searchParams.get("has_discount"),
      searchParams.get("service_type"),
      searchParams.get("gender"),
      searchParams.get("search"),
      selectedCity?.id,
    ],
    ({ pageParam }) =>
      shopService.getAll({
        lang: language?.locale,
        search: searchParams.get("search") || undefined,
        city_id: selectedCity?.id,
        location_type: "2",
        column: searchParams.has("column") ? searchParams.get("column") : "distance",
        sort: searchParams.has("sort") ? searchParams.get("sort") : "asc",
        "address[latitude]": searchParams.get("latitude") || settings?.latitude,
        "address[longitude]": searchParams.get("longitude") || settings?.longitude,
        page: pageParam,
        order_by: searchParams.get("order_by"),
        "service_prices[0]": debouncePriceFrom,
        "service_prices[1]": debouncePriceTo,
        category_id: searchParams.get("category_id"),
        ...Object.assign(
          {},
          ...searchParams.getAll("take").map((take, index) => ({ [`take[${index}]`]: take }))
        ),
        has_discount: searchParams.has("has_discount") ? searchParams.get("has_discount") : 0,
        service_type: searchParams.get("service_type"),
        gender: searchParams.get("gender"),
      }),
    {
      keepPreviousData: true,
      enabled: hasQuery,
      getNextPageParam: (lastPage) => lastPage.links.next && lastPage.meta.current_page + 1,
    }
  );

  const shopList = extractDataFromPagination(shops?.pages);

  const { data: serviceData } = useQuery({
    queryKey: ["search-services", language?.locale, search],
    queryFn: () =>
      serviceService.massageServicesList({
        lang: language?.locale,
        perPage: 20,
        search: search || undefined,
      }),
    enabled: !!search,
  });
  const servicePayload: any = (serviceData as any)?.data;
  const serviceList: any[] = Array.isArray(servicePayload)
    ? servicePayload
    : servicePayload?.data || [];

  if (!isLoading && shopList && shopList.length === 0 && serviceList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-24 h-24 rounded-full flex items-center justify-center text-primary mb-4">
          <SearchIcon />
        </div>
        <h3 className="text-head-md font-serif font-bold text-text-heading mb-2">
          {t("no.results")}
        </h3>
        <p className="text-body-sm text-text-muted mb-8">{t("try.adjusting.filters")}</p>
      </div>
    );
  }

  if (!hasQuery) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-24 h-24 rounded-full flex items-center justify-center text-primary mb-4">
          <SearchIcon />
        </div>
        <h3 className="text-head-md font-serif font-bold text-text-heading mb-2">Search</h3>
        <p className="text-body-sm text-text-muted">
          Type to search for services, spas, rides and more.
        </p>
      </div>
    );
  }

  if (isLoading && serviceList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        {Array.from(Array(3).keys()).map((item) => (
          <div key={item} className="flex items-center gap-4 mb-6 w-full max-w-md">
            <div className="w-24 h-24 rounded-3xl bg-surface-muted animate-pulse" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 w-3/4 rounded-lg bg-surface-muted animate-pulse" />
              <div className="h-3 w-1/2 rounded-lg bg-surface-muted animate-pulse" />
              <div className="h-3 w-1/4 rounded-lg bg-surface-muted animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="xl:h-[calc(100vh-100px)] flex flex-col pt-7 xl:mx-7">
      <div className="flex items-center justify-between mb-6">
        <SectionHeader title={<Translate value="results" />} viewAllHref="/search" />
        <div className="flex items-center gap-2.5 xl:hidden">
          <IconButton color="grayOutlined" size="medium" onClick={onMapButtonClick}>
            <Map2LineIcon />
          </IconButton>
          <IconButton color="grayOutlined" onClick={onFilterButtonClick} size="medium">
            <FilterLineIcon />
          </IconButton>
        </div>
      </div>
      <div className="overflow-y-auto flex-1 lg:pt-4 pt-4 gap-6 flex flex-col h-full">
        {serviceList.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-brand-ink">Services</h2>
            {serviceList.map((svc: any) => (
              <Link
                key={svc.id}
                href={`/massage/book/${svc.id}`}
                className="flex items-center justify-between rounded-2xl border border-border-soft bg-white p-4 shadow-soft"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text-heading">{svc.title}</p>
                  <p className="text-xs text-text-muted">{svc.shop?.translation?.title || ""}</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-text-heading">
                  ₦{Number(svc.price).toLocaleString()}
                </span>
              </Link>
            ))}
          </div>
        )}
        <InfiniteLoader hasMore={hasNextPage} loadMore={fetchNextPage} loading={isFetchingNextPage}>
          {shopList?.map((shop) => (
            <PremiumServiceCard
              key={shop.id}
              id={String(shop.id)}
              name={shop.translation?.title || "Spa"}
              type={
                (shop as any).shop_type === "taxi"
                  ? "taxi"
                  : (shop as any).shop_type === "spa"
                  ? "spa"
                  : "masseuse"
              }
              image={shop.background_img || "/img/providers/default.jpg"}
              location={(shop as any).address?.city?.translation?.title || "Lagos"}
              rating={shop.r_avg || 0}
              reviewCount={shop.r_count || 0}
              price={shop.min_price}
              services={[shop.translation?.title || "Spa Services"]}
              href={`/shops/${shop.slug}`}
              verified={shop.verify}
            />
          ))}
        </InfiniteLoader>
      </div>
    </div>
  );
};
