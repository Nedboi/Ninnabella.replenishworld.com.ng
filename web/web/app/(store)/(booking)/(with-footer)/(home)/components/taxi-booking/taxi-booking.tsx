"use client";

import Link from "next/link";
import { Translate } from "@/components/translate";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import Image from "next/image";
import { ListHeader } from "@/components/list-header";

interface TaxiCategory {
  label: string;
  icon: string;
}

const taxiCategories: TaxiCategory[] = [
  { label: "Standard", icon: "/img/icons/taxi.svg" },
  { label: "Comfort", icon: "/img/icons/taxi.svg" },
  { label: "SUV", icon: "/img/icons/taxi.svg" },
  { label: "Executive", icon: "/img/icons/taxi.svg" },
];

export const TaxiBooking = () => {
  const { t } = useTranslation();

  return (
    <section className="mt-14 px-4">
      <div className="max-w-3xl mx-auto">
        <ListHeader title={t("book.taxi")} />
        <p className="body-sm text-text-muted text-center mb-8">
          <Translate value="taxi.booking.description" />
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {taxiCategories.map((cat) => (
            <div
              key={cat.label}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border-soft bg-surface"
            >
              <Image
                src={cat.icon}
                alt={cat.label}
                width={20}
                height={20}
                className="object-contain"
              />
              <span className="text-sm font-medium text-text-heading">{cat.label}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border-soft bg-surface p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute left-3 top-3 text-gray-400"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <input
                  id="taxi-pickup"
                  type="text"
                  className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-border-soft bg-white text-sm focus:outline-none focus:border-primary"
                  placeholder={t("enter.pickup")}
                  aria-label={t("pickup.location")}
                />
              </div>
            </div>
            <div className="flex-1">
              <div className="relative">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute left-3 top-3 text-gray-400"
                >
                  <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                  <polyline points="17 21 17 14 7 14 7 21" />
                  <polyline points="7 3 7 8 15 8 15 3" />
                  <line x1="12" y1="17" x2="12" y2="13" />
                </svg>
                <input
                  id="taxi-dropoff"
                  type="text"
                  className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-border-soft bg-white text-sm focus:outline-none focus:border-primary"
                  placeholder={t("enter.destination")}
                  aria-label={t("destination")}
                />
              </div>
            </div>
          </div>
          <Link href="/taxi" className="block w-full">
            <Button size="large" fullWidth className="py-4 text-base">
              <Translate value="find.taxi" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
