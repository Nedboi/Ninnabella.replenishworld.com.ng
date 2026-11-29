"use client";

import { useSettings } from "@/hook/use-settings";
import { useTranslation } from "react-i18next";
import { useInfiniteQuery } from "@tanstack/react-query";
import { masterService } from "@/services/master";
import { extractDataFromPagination } from "@/utils/extract-data";
import { ListHeader } from "@/components/list-header";
import Image from "next/image";
import clsx from "clsx";
import Link from "next/link";

export const IndependentMasseuses = () => {
  const { language } = useSettings();
  const { t } = useTranslation();
  const { data: masters } = useInfiniteQuery(
    ["independent-masseuses", language?.locale],
    () =>
      masterService.list({
        lang: language?.locale,
        perPage: 7,
        column: "r_avg",
        sort: "desc",
      }),
    {}
  );

  const masterList = extractDataFromPagination(masters?.pages);

  return (
    <section className="mt-14">
      <ListHeader title={t("independent.masseuses")} />
      <div className="grid lg:grid-cols-6 sm:grid-cols-4 grid-cols-2 lg:grid-rows-5 grid-rows-2 lg:gap-7 md:gap-4 gap-2.5">
        {masterList?.map((master, i) => (
          <div
            className={clsx(
              "relative rounded-button overflow-hidden",
              i === 0 && "col-span-2 lg:row-span-5 row-span-2 aspect-[427/517]",
              i === 1 && " col-span-2 lg:row-span-2 row-span-1 aspect-[345/174] md:aspect-auto",
              (i === 2 || i === 3) && "lg:row-span-2 row-span-1 aspect-[169/192] md:aspect-auto",
              (i === 4 || i === 5) &&
                "lg:row-span-3 row-span-1 col-span-2 sm:col-span-1 aspect-[345/174] md:aspect-auto",
              i === 6 && "lg:row-span-3 sm:col-span-2 col-span-2"
            )}
            key={master.id}
          >
            <Link href={`/masters/${master.id}`}>
              <Image
                src={master.img || "/img/image-load-failed.png"}
                alt={master.firstname || "masseuse"}
                fill
                className="object-cover"
              />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
};
