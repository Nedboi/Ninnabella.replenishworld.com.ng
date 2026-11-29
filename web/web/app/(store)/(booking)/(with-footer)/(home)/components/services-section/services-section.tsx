"use client";

import { Paginate } from "@/types/global";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { categoryService } from "@/services/category";
import { useInfiniteQuery } from "@tanstack/react-query";
import { extractDataFromPagination } from "@/utils/extract-data";
import { Category } from "@/types/category";
import Link from "next/link";
import Image from "next/image";
import { useMediaQuery } from "@/hook/use-media-query";
import clsx from "clsx";
import { Translate } from "@/components/translate";

interface ServicesSectionProps {
  data?: Paginate<Category>;
  showTitle?: boolean;
}

export const ServicesSection = ({ data, showTitle = true }: ServicesSectionProps) => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { data: services, hasNextPage } = useInfiniteQuery(
    ["services-section", language?.locale],
    ({ pageParam }) =>
      categoryService.getAll({
        lang: language?.locale,
        perPage: 12,
        type: "service",
        page: pageParam,
        column: "input",
        sort: "asc",
      }),
    {
      initialData: data ? { pages: [data], pageParams: [1] } : undefined,
      getNextPageParam: (lastPage) => lastPage.links.next && lastPage.meta.current_page + 1,
      suspense: true,
    }
  );

  const serviceList = extractDataFromPagination(services?.pages);

  if (!serviceList?.length) return null;

  // Service category icons mapping
  const serviceIcons: Record<string, string> = {
    hair: "/img/icons/hair.svg",
    nails: "/img/icons/nails.svg",
    massage: "/img/icons/massage.svg",
    makeup: "/img/icons/makeup.svg",
    spa: "/img/icons/spa.svg",
    barber: "/img/icons/barber.svg",
    waxing: "/img/icons/waxing.svg",
    eyelashes: "/img/icons/eyelashes.svg",
    default: "/img/icons/service-default.svg",
  };

  return (
    <section className="px-4 py-12">
      {showTitle && (
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-text-heading font-bold text-lg tracking-tight">
            <Translate value="services" />
          </h2>
          <Link href="/services" className="text-sm font-medium text-primary">
            <Translate value="view.all" />
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-1 -mt-0.5"
            >
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {serviceList.slice(0, 6).map((service) => (
          <Link
            key={service.id}
            href={`/search?category_id=${service.id}`}
            className="group relative rounded-xl border border-border-soft bg-surface p-4 hover:border-primary hover:shadow-medium transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors">
              <Image
                src={
                  serviceIcons[service.translation?.title?.toLowerCase() || "default"] ||
                  serviceIcons.default
                }
                alt={service.translation?.title || "service"}
                width={20}
                height={20}
                className="object-contain"
              />
            </div>
            <h3 className="text-sm font-semibold text-text-heading leading-tight group-hover:text-primary transition-colors">
              {service.translation?.title}
            </h3>
            <p className="text-xs text-text-muted mt-1 line-clamp-2">
              {service.translation?.title || <Translate value="spa.services" />}
            </p>
          </Link>
        ))}
        {hasNextPage && (
          <Link
            href="/services"
            className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-soft bg-surface/50 p-4 hover:border-primary hover:bg-primary/5 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg border-2 border-border-soft flex items-center justify-center mb-3 group-hover:border-primary">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400 group-hover:text-primary"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <span className="text-xs font-medium text-text-muted group-hover:text-primary transition-colors">
              <Translate value="more.services" />
            </span>
          </Link>
        )}
      </div>
    </section>
  );
};
