"use client";

import Image from "next/image";
import Link from "next/link";
import { Translate } from "@/components/translate";

interface ProviderCard {
  id: string;
  name: string;
  type: "spa" | "masseuse" | "taxi";
  image: string;
  location: string;
  rating: number;
  reviewCount: number;
  price: number;
  services: string[];
  href: string;
}

const providers: ProviderCard[] = [
  {
    id: "serenity-spa",
    name: "Serenity Spa & Wellness",
    type: "spa",
    image: "/img/providers/serenity-spa.jpg",
    location: "Victoria Island, Lagos",
    rating: 4.9,
    reviewCount: 128,
    price: 25000,
    services: ["Swedish Massage", "Facials", "Body Treatments"],
    href: "/shops/serenity-spa",
  },
  {
    id: "elite-masseuse",
    name: "Adaeze Okonkwo",
    type: "masseuse",
    image: "/img/providers/adaeze.jpg",
    location: "Maitama, Abuja",
    rating: 5.0,
    reviewCount: 94,
    price: 18000,
    services: ["Deep Tissue", "Sports Massage", "Aromatherapy"],
    href: "/masters/adaeze-okonkwo",
  },
  {
    id: "city-taxi",
    name: "City Executive Taxi",
    type: "taxi",
    image: "/img/providers/city-taxi.jpg",
    location: "Port Harcourt, Rivers",
    rating: 4.8,
    reviewCount: 210,
    price: 4500,
    services: ["Standard", "Comfort", "SUV", "Executive"],
    href: "/taxi",
  },
];

export const FeaturedProviders = () => (
  <section className="px-4 py-20">
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10">
        <div className="flex flex-col gap-1">
          <h2 className="text-head-md font-serif font-bold text-text-heading tracking-tight">
            <Translate value="featured.providers" />
          </h2>
          <p className="text-body-sm text-text-muted">
            <Translate value="top.rated.professionals" />
          </p>
        </div>
        <Link
          href="/search"
          className="flex items-center gap-1.5 text-body-sm font-medium text-warm-800 hover:underline underline-offset-4"
        >
          <Translate value="view.all.providers" />
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-0.5"
          >
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {providers.map((provider) => {
          const isTaxi = provider.type === "taxi";
          const typeLabel = provider.type.charAt(0).toUpperCase() + provider.type.slice(1);
          const typeColor: string =
            {
              spa: "text-warm-800",
              masseuse: "text-emerald-700",
              taxi: "text-blue-700",
            }[provider.type] ?? "text-warm-800";

          return (
            <Link key={provider.id} href={provider.href} className="block">
              <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-white shadow-soft hover:shadow-medium hover:-translate-y-1 hover:border-warm-800/50 transition-all duration-300">
                <div className="aspect-[4/5] bg-surface-muted">
                  <Image
                    src={provider.image}
                    alt={provider.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="w-2 h-2 rounded-full bg-warm-400" />
                  </div>
                  <div className="absolute bottom-3 left-3 bg-black/70 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                    {provider.location}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start gap-2 mb-3">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${typeColor}`}>
                      {typeLabel}
                    </span>
                  </div>
                  <h3 className="text-head-sm font-serif font-bold text-text-heading leading-tight mb-2 group-hover:text-warm-800 transition-colors">
                    {provider.name}
                  </h3>
                  <p className="text-body-sm text-text-muted mb-4 line-clamp-2">
                    {provider.services.slice(0, 3).join(", ")}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-head-sm font-bold text-text-heading">
                      ₦{provider.price.toLocaleString()}
                    </span>
                    <span className="text-caption text-text-muted">/session</span>
                  </div>
                  <div className="mt-4">
                    <button className="w-full py-3 rounded-xl border border-warm-800 text-warm-800 font-semibold text-sm hover:bg-warm-800 hover:text-white transition-colors">
                      {isTaxi ? <Translate value="book.ride" /> : <Translate value="book.now" />}
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default FeaturedProviders;
