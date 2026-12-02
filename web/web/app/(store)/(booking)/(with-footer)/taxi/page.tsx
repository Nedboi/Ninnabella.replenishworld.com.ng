"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/button";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { useJsApiLoader } from "@react-google-maps/api";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { checkoutService } from "@/services/checkout";

const libraries: "places"[] = ["places"];

const getStepDotClass = (step: string, n: number): string => {
  if (step === "search") return n <= 1 ? "bg-primary" : "bg-border-soft";
  if (step === "select") return n <= 2 ? "bg-primary" : "bg-border-soft";
  return "bg-primary";
};

const getStepLabelClass = (step: string, key: string): string =>
  step === key ? "text-xs font-medium text-text-heading" : "text-xs font-medium text-text-muted";

interface VehicleCategory {
  id: string;
  label: string;
  icon: string;
  description: string;
  baseFare: string;
}

const vehicleCategories: VehicleCategory[] = [
  {
    id: "standard",
    label: "Standard",
    icon: "https://backend.replenishworld.com.ng/resources/LxupxdQ3p0UL9GaP1smudlEm-U7w6JAvsEBCydOsmHUlpRUhUMHDC21Hs9QMU5ILnUN2TzUxvmENZq1O76fqOLK29pBcFTxunVRONNdRXyhSvq5C_sas2YgOLRWRuJT81QpchOOzFYGkbetoD9ZzH7LDbW35FfOZ6oQ0QH0ee1XY6LVkfwN2hUna7uZn4gW3.jpeg",
    description: "Economy ride for everyday trips",
    baseFare: "₦500",
  },
  {
    id: "comfort",
    label: "Comfort",
    icon: "https://backend.replenishworld.com.ng/resources/T4Zj9I3UhbPBKj6dF4LTlD2s3mUzUC7s6a7C8Mu6V3wGrtAYhqao9ibvrNNw_kBDO8xoMu2XjDHGh7cpiE0eOWFfpag1fI3kegi7hNoAXetBWbNuI3oSAnzLIv18EWA1X30srFjf4wpxvGPzCJDPbyitPpZWe3-E2dnXt91JF7FVW_YbbOFz7Hkr9J8Bj0o6.jpeg",
    description: "Newer cars with extra legroom",
    baseFare: "₦700",
  },
  {
    id: "suv",
    label: "SUV",
    icon: "https://backend.replenishworld.com.ng/resources/images.jpeg",
    description: "Spacious rides for groups and luggage",
    baseFare: "₦1,000",
  },
  {
    id: "executive",
    label: "Executive",
    icon: "https://backend.replenishworld.com.ng/resources/rce2R8-bejpNEsLpHkiqs2RoWcSLVzFbj2LLn3mLubdBRQxftguigyx6r9P5BRwsW7121hKYlLoLFu3Te3FpGOK8RSpQm2yezUqTI4OuUaFHlNyZMxhDDfUmXUnZZP6LMFqEE_jKNwJjpiup3eivDMm6bSx5fglqsD61CdIB0BppXg7mCgBhrp5rnhsBrkP9.jpeg",
    description: "Luxury vehicles for business travel",
    baseFare: "₦1,500",
  },
];

export const dynamic = "force-dynamic";

export const TaxiBookingPage = () => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const searchParams = useSearchParams();
  const carTitle = searchParams.get("title");
  const carPrice = searchParams.get("price");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>("standard");
  const [step, setStep] = useState<"search" | "select" | "confirm">("search");

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: settings?.google_map_key || process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "",
    libraries,
  });

  const handleBook = () => {
    setStep("select");
  };

  const handlePayment = async () => {
    if (!pickup || !destination) {
      alert("Please enter pickup and destination.");
      return;
    }
    try {
      const amount = carPrice ? Number(carPrice) : 500;
      const url = await checkoutService.initiate({
        amount,
        model_type: "shop",
        model_id: 540,
        title: carTitle || "Taxi ride",
      });
      window.location.href = url;
    } catch (e: any) {
      alert(e?.message || "Unable to start payment.");
    }
  };

  if (step === "confirm") {
    return (
      <div className="min-h-screen bg-surface px-4 py-12">
        <div className="max-w-sm mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-emerald-600"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text-heading mb-2">{t("booking.confirmed")}</h2>
          <p className="text-sm text-text-muted mb-8">{t("booking.thank.you")}</p>

          <div className="rounded-xl p-6 border border-border-soft bg-surface space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-muted">{t("driver")}</span>
              <span className="text-sm font-semibold text-text-heading">James Adebayo</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-muted">{t("vehicle")}</span>
              <span className="text-sm font-semibold text-text-heading">
                Toyota Corolla • ABC-123-DE
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-muted">{t("estimated.arrival")}</span>
              <span className="text-sm font-semibold text-text-heading">5 min</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-border-soft">
              <span className="text-sm text-text-muted">{t("total.fare")}</span>
              <span className="text-sm font-bold text-text-heading">
                {vehicleCategories.find((c) => c.id === selectedCategory)?.baseFare}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <Button
              size="large"
              fullWidth
              className="py-4 text-base"
              onClick={() => setStep("search")}
            >
              {t("book.another")}
            </Button>
            <Link href="/profile" className="block">
              <Button
                size="large"
                fullWidth
                color="whiteOutlined"
                className="py-4 text-base border-2"
              >
                {t("my.bookings")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="px-4 py-4 bg-surface border-b border-border-soft">
        <button className="text-text-muted">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-semibold text-text-heading">{t("book.taxi")}</h1>
      </header>

      {isLoaded ? (
        <section className="px-4 py-4">
          <div className="max-w-sm mx-auto">
            {/* Step indicator */}
            <div className="flex items-center gap-4 mb-8 px-1">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex-1 relative">
                  <div className={`w-3 h-3 rounded-full mx-auto ${getStepDotClass(step, n)}`} />
                  {n < 3 && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-[1px] h-3 bg-border-soft" />
                  )}
                </div>
              ))}
              <div className="flex flex-col items-center">
                <span className={getStepLabelClass(step, "search")}>{t("pickup.dropoff")}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className={getStepLabelClass(step, "select")}>{t("select.vehicle")}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className={getStepLabelClass(step, "confirm")}>{t("confirm.booking")}</span>
              </div>
            </div>

            {carTitle && (
              <div className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs text-text-muted">Selected ride</p>
                  <p className="truncate text-sm font-semibold text-text-heading">{carTitle}</p>
                </div>
                {carPrice && (
                  <span className="shrink-0 text-sm font-bold text-primary">
                    ?{Number(carPrice).toLocaleString()}/day
                  </span>
                )}
              </div>
            )}

            {/* Search form */}
            <div className="rounded-2xl p-4 border border-border-soft bg-surface space-y-4">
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
                  type="text"
                  className="pl-10 pr-4 py-3 w-full rounded-xl border border-border-soft bg-white text-sm focus:outline-none focus:border-primary placeholder:text-text-muted"
                  placeholder={t("enter.pickup")}
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  aria-label={t("pickup.location")}
                />
              </div>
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
                  type="text"
                  className="pl-10 pr-4 py-3 w-full rounded-xl border border-border-soft bg-white text-sm focus:outline-none focus:border-primary placeholder:text-text-muted"
                  placeholder={t("enter.destination")}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  aria-label={t("destination")}
                />
              </div>
            </div>

            {/* Vehicle categories */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-text-heading mb-4">
                {t("vehicle.category")}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {vehicleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={clsx(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border border-border-soft bg-surface",
                      selectedCategory === cat.id
                        ? "border-primary bg-primary/10"
                        : "text-text-muted hover:border-primary hover:bg-primary/5 transition-all"
                    )}
                  >
                    <Image
                      src={cat.icon}
                      alt={cat.label}
                      width={24}
                      height={24}
                      className="object-contain"
                    />
                    <span className="text-xs font-semibold">{cat.label}</span>
                    <span className="text-[10px] text-text-muted">{cat.baseFare}</span>
                  </button>
                ))}
              </div>
            </div>

            <Button
              size="large"
              fullWidth
              className="py-4 text-base mt-6"
              disabled={!pickup || !destination || !selectedCategory}
              onClick={handlePayment}
            >
              {t("find.taxi")}
            </Button>
          </div>
        </section>
      ) : (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-pulse rounded-full h-8 w-8 bg-gray-200 dark:bg-gray-700 mb-4" />
          <p className="text-sm text-text-muted">{t("loading.maps")}</p>
        </div>
      )}
    </div>
  );
};

export default TaxiBookingPage;
