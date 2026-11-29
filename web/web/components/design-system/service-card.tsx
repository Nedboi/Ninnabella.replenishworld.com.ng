"use client";

import Image from "next/image";
import Link from "next/link";

interface ServiceCardProps {
  id: string | number;
  title: string;
  description?: string;
  price?: number;
  promotionalPrice?: number | null;
  image: string;
  rating?: number;
  reviewCount?: number;
  href: string;
  location?: string;
  duration?: number;
  tags?: string[];
}

export const ServiceCard = ({
  id,
  title,
  description,
  price,
  promotionalPrice,
  image,
  rating,
  reviewCount,
  href,
  location,
  duration,
  tags,
}: ServiceCardProps) => {
  const displayPrice = promotionalPrice ?? price;
  const savings = price && promotionalPrice && promotionalPrice < price;

  return (
    <Link
      href={href}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-surface shadow-soft transition-all duration-300 hover:shadow-medium hover:-translate-y-1 hover:border-primary/50">
        <div className="relative aspect-[4/5] bg-surface-muted">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {savings && (
            <div className="absolute top-3 left-3 bg-warm-800 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-medium">
              Sale
            </div>
          )}
          {rating && (
            <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-soft border border-white/50">
              <span className="flex items-center gap-1 text-body-sm font-semibold text-text-heading">
                <span className="text-yellow-500">★</span>
                {rating}
                {reviewCount && <span className="text-text-muted text-xs">({reviewCount})</span>}
              </span>
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="text-head-sm font-semibold text-text-heading leading-tight mb-2 group-hover:text-warm-800 transition-colors">
            {title}
          </h3>
          {location && (
            <p className="text-caption text-text-muted mb-3 flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {location}
            </p>
          )}
          {description && (
            <p className="text-body-sm text-text-body leading-relaxed mb-4 line-clamp-2">{description}</p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              {displayPrice && (
                <div className="flex items-baseline gap-1">
                  <span className="text-head-sm font-bold text-text-heading">
                    {displayPrice !== null ? `₦${displayPrice.toLocaleString()}` : "Price on request"}
                  </span>
                  {savings && (
                    <span className="text-caption text-text-muted line-through">
                      ₦{price.toLocaleString()}
                    </span>
                  )}
                </div>
              )}
              {duration && (
                <span className="text-caption text-text-muted">
                  {duration} min
                </span>
              )}
            </div>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-warm-800 group-hover:text-warm-600 transition-colors"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
};
