"use client";

import Image from "next/image";
import Link from "next/link";
import { Translate } from "@/components/translate";
import { createRatingText } from "@/utils/create-rating-text";
import clsx from "clsx";

interface PremiumServiceCardProps {
  id: string;
  name: string;
  type: "spa" | "masseuse" | "taxi";
  image: string;
  location: string;
  rating: number;
  reviewCount: number;
  price?: number;
  services: string[];
  href: string;
  verified?: boolean;
}

export const PremiumServiceCard = ({
  name,
  type,
  image,
  location,
  rating,
  reviewCount,
  price,
  services,
  href,
  verified = false,
}: PremiumServiceCardProps) => {
  const typeConfig: Record<string, { label: string; color: string; icon: string }> = {
    spa: { label: "Spa", color: "text-warm-800 bg-warm-50", icon: "/img/icons/spa.svg" },
    masseuse: {
      label: "Masseuse",
      color: "text-emerald-700 bg-emerald-50",
      icon: "/img/icons/massage.svg",
    },
    taxi: { label: "Taxi", color: "text-blue-700 bg-blue-50", icon: "/img/icons/taxi.svg" },
  };

  const config = typeConfig[type] || typeConfig.spa;
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.floor(rating));

  return (
    <Link href={href} className="group block">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border-soft bg-white shadow-soft hover:shadow-medium hover:-translate-y-1 hover:border-warm-800/50 transition-all duration-300">
        <div className="aspect-[16/10] sm:aspect-[4/5] bg-surface-muted">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {/* Verified badge */}
          {verified && (
            <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm shadow-soft border border-white/50">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                Verified
              </span>
            </div>
          )}
          {/* Location badge */}
          <div className="absolute bottom-3 left-3 bg-black/70 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
            {location}
          </div>
          {/* Type tag */}
          <div className="absolute top-3 left-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${config.color}`}
            >
              {config.label}
            </span>
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-2 mb-3">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
              {config.label}
            </span>
          </div>
          <h3 className="text-head-sm font-serif font-bold text-text-heading leading-tight mb-2 group-hover:text-warm-800 transition-colors">
            {name}
          </h3>
          <div className="flex items-center gap-1 text-xs text-warm-500 mb-2">
            {stars.map((_, i) => (
              <svg
                key={i}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-yellow-500"
              >
                <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.416 3.967 1.48-8.279-6.064-5.828 8.332-1.151z" />
              </svg>
            ))}
            <span className="text-text-muted ml-1">{rating}</span>
            <span className="text-text-muted">({reviewCount})</span>
          </div>
          <p className="text-body-sm text-text-muted mb-4 line-clamp-2">
            {services.slice(0, 3).join(", ")}
          </p>
          <div className="flex items-baseline gap-1 mb-4">
            {price && (
              <>
                <span className="text-head-sm font-bold text-text-heading">
                  ₦{price.toLocaleString()}
                </span>
                <span className="text-caption text-text-muted">/session</span>
              </>
            )}
          </div>
          <span className="block w-full py-3 rounded-xl border border-warm-800 text-warm-800 font-semibold text-sm text-center hover:bg-warm-800 hover:text-white transition-colors">
            <Translate value="book.now" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PremiumServiceCard;
