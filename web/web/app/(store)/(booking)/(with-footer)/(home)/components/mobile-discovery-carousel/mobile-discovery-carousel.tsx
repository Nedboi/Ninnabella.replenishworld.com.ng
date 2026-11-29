"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { Translate } from "@/components/translate";
import { MobileDiscoveryCard } from "./mobile-discovery-card";
import { resolveImageUrl } from "./image-resolver";

export interface MobileDiscoveryCarouselProps {
  title: string;
  subtitle?: string;
  items: any[];
  imageField?: string | ((item: any) => string);
  titleField?: string | ((item: any) => string);
  subtitleField?: string | ((item: any) => string);
  priceField?: string | ((item: any) => string);
  priceSuffix?: string;
  ratingField?: string | ((item: any) => string);
  reviewCountField?: string | ((item: any) => string);
  hrefField: string | ((item: any) => string);
  hrefPrefix?: string;
  locationRow?: boolean;
  renderCondition?: (item: any) => boolean;
  LoadingSkeleton?: ReactNode;
  EmptyState?: ReactNode;
  ErrorState?: ReactNode;
  seeAllHref?: string;
  showSeeAll?: boolean;
}

/** Section header shared by all discovery carousels. */
const SectionHeader = ({
  title,
  subtitle,
  seeAllHref,
  showSeeAll,
}: {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  showSeeAll: boolean;
}) => (
  <div className="mb-3 flex items-end justify-between">
    <div>
      <h2 className="text-lg font-bold text-brand-ink">{title}</h2>
      {subtitle && <p className="text-[13px] text-brand-muted">{subtitle}</p>}
    </div>
    {showSeeAll && seeAllHref && (
      <Link
        href={seeAllHref}
        className="flex items-center gap-1 text-[13px] font-semibold text-primary"
      >
        <Translate value="see.all" />
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      </Link>
    )}
  </div>
);

const SkeletonCards = () => (
  <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1">
    {[0, 1].map((i) => (
      <div
        key={i}
        className="w-[78%] min-w-[230px] flex-shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white animate-pulse sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
      >
        <div className="h-[150px] w-full bg-surface-muted" />
        <div className="space-y-2 px-3 pb-3 pt-2.5">
          <div className="h-4 w-2/3 rounded bg-surface-muted" />
          <div className="h-3 w-1/2 rounded bg-surface-muted" />
          <div className="h-4 w-1/3 rounded bg-surface-muted" />
        </div>
      </div>
    ))}
  </div>
);

export const MobileDiscoveryCarousel = ({
  title,
  subtitle,
  items = [],
  imageField = "imageUrl",
  titleField = "title",
  subtitleField = "subtitle",
  priceField = "price",
  priceSuffix,
  ratingField = "rating",
  reviewCountField = "reviewCount",
  hrefField,
  hrefPrefix = "",
  locationRow = false,
  renderCondition,
  LoadingSkeleton,
  EmptyState,
  ErrorState,
  seeAllHref,
  showSeeAll = true,
}: MobileDiscoveryCarouselProps) => {
  const [loading, setLoading] = useState(true);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 100);
    return () => clearTimeout(t);
  }, []);

  const getImageUrl = (item: any): string => {
    let rawImage: string | undefined;
    if (typeof imageField === "function") {
      rawImage = imageField(item);
    } else {
      rawImage = item[imageField as keyof typeof item];
    }
    if (rawImage && typeof rawImage === "string") return resolveImageUrl(rawImage);
    if (item.background_img) return resolveImageUrl(item.background_img);
    if (item.logo_img) return resolveImageUrl(item.logo_img);
    if (item.img) return resolveImageUrl(item.img);
    return resolveImageUrl(undefined);
  };

  const getNestedValue = (item: any, field: string): any => {
    if (!item) return undefined;
    const parts = field.split(".");
    return parts.reduce((current, part) => {
      if (current == null || typeof current !== "object") return undefined;
      return current[part];
    }, item);
  };

  const getText = (
    item: any,
    field: string | ((item: any) => string),
    fallback: string
  ): string => {
    if (typeof field === "function") return field(item) || fallback;
    const val = getNestedValue(item, field);
    return val != null && val !== "" ? String(val) : fallback;
  };

  const getHref = (item: any): string => {
    if (typeof hrefField === "function") {
      const val = hrefField(item);
      return val ? String(val) : "#";
    }
    const raw = getNestedValue(item, hrefField);
    if (raw == null) return "#";
    const rawStr = String(raw);
    const path = rawStr.startsWith("/") ? rawStr : `/${rawStr}`;
    // When a prefix is provided, strip the leading slash to avoid double slashes (e.g. /masters//128).
    return hrefPrefix ? `${hrefPrefix}${rawStr.replace(/^\//, "")}` : path;
  };

  const hasData = items.length > 0;

  if (loading && LoadingSkeleton) {
    return (
      <section className="px-4 py-3">
        <div className="mx-auto w-full max-w-7xl">
          <SectionHeader
            title={title}
            subtitle={subtitle}
            seeAllHref={seeAllHref}
            showSeeAll={showSeeAll}
          />
          <SkeletonCards />
        </div>
      </section>
    );
  }

  if (error && ErrorState) {
    return (
      <section className="px-4 py-3">
        <div className="mx-auto w-full max-w-7xl py-6 text-center">{ErrorState}</div>
      </section>
    );
  }

  if (!hasData && EmptyState) {
    return (
      <section className="px-4 py-3">
        <div className="mx-auto w-full max-w-7xl py-6 text-center">
          <p className="text-sm text-brand-muted">{EmptyState}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 py-3">
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeader
          title={title}
          subtitle={subtitle}
          seeAllHref={seeAllHref}
          showSeeAll={showSeeAll}
        />
        <div className="relative">
          <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1">
            {items.map((item, idx) => {
              if (renderCondition && !renderCondition(item)) return null;
              return (
                <MobileDiscoveryCard
                  key={item.id || idx}
                  imageUrl={getImageUrl(item)}
                  title={getText(item, titleField, "Untitled")}
                  subtitle={getText(item, subtitleField, "")}
                  price={getText(item, priceField, "")}
                  priceSuffix={priceSuffix}
                  rating={getText(item, ratingField, "")}
                  reviewCount={getText(item, reviewCountField, "")}
                  href={getHref(item)}
                  showPrice
                  showRating
                  locationRow={locationRow}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MobileDiscoveryCarousel;
