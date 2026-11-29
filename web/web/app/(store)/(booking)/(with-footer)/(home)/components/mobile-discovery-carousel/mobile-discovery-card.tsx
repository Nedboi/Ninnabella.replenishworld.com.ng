import Link from "next/link";
import { ReactNode } from "react";
import { ImageWithFallBack } from "@/components/image";
import { resolveImageUrl } from "./image-resolver";

export interface MobileDiscoveryCardProps {
  /** Image URL for the card */
  imageUrl: string;
  /** Alternative fallback image URL */
  fallbackImage?: string;
  /** Card title text */
  title: string;
  /** Description/location text */
  subtitle?: string;
  /** Price text to display */
  price?: string;
  /** Text shown right after the price (e.g. "/day") */
  priceSuffix?: string;
  /** Rating display text or number */
  rating?: string | number;
  /** Review count text */
  reviewCount?: string;
  /** Destination URL */
  href: string;
  /** Custom content to render in the card body */
  children?: ReactNode;
  /** Whether to show price */
  showPrice?: boolean;
  /** Whether to show rating */
  showRating?: boolean;
  /** Show the subtitle as a location row with a pin icon */
  locationRow?: boolean;
  /** Aspect/height class for the image container */
  imageAspectClass?: string;
}

const GoldStar = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFA500" aria-hidden="true">
    <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.416 3.967 1.48-8.279-6.064-5.828 8.332-1.151z" />
  </svg>
);

const MapPin = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EC32A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

/**
 * Discovery card — one card per view on mobile with a peek of the next,
 * two on tablet, three on desktop. Shared by all homepage carousels.
 */
export const MobileDiscoveryCard = ({
  imageUrl,
  fallbackImage = "/img/services/spa.jpg",
  title,
  subtitle,
  price,
  priceSuffix,
  rating,
  reviewCount,
  href,
  children,
  showPrice = true,
  showRating = true,
  locationRow = false,
  imageAspectClass = "h-[150px]",
}: MobileDiscoveryCardProps) => {
  const resolvedImage = imageUrl || fallbackImage;
  const hasRating = showRating && rating !== undefined && rating !== "" && Number(rating) > 0;

  return (
    <Link
      href={href}
      className="block w-[78%] min-w-[230px] flex-shrink-0 snap-start sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
    >
      <div className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_2px_10px_rgba(21,19,46,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(21,19,46,0.10)]">
        {/* Image */}
        <div className={`relative w-full overflow-hidden bg-surface-muted ${imageAspectClass}`}>
          <ImageWithFallBack
            src={resolveImageUrl(resolvedImage, fallbackImage)}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className="flex flex-col gap-1 px-3 pb-3 pt-2.5">
          <h3 className="truncate text-[15px] font-bold leading-snug text-brand-ink">{title}</h3>

          {locationRow && subtitle && (
            <p className="flex items-center gap-1 truncate text-xs text-brand-muted">
              <MapPin />
              <span className="truncate">{subtitle}</span>
            </p>
          )}

          {!locationRow && subtitle && (
            <p className="truncate text-xs text-brand-muted">{subtitle}</p>
          )}

          {hasRating && (
            <p className="flex items-center gap-1 text-[13px]">
              <GoldStar />
              <span className="font-semibold text-brand-ink">{rating}</span>
              {!!reviewCount && <span className="text-brand-muted">({reviewCount})</span>}
            </p>
          )}

          {showPrice && !!price && (
            <p className="text-[15px] font-extrabold text-brand-ink">
              {price}
              {!!priceSuffix && (
                <span className="text-xs font-semibold text-brand-muted">{priceSuffix}</span>
              )}
            </p>
          )}

          {children}
        </div>
      </div>
    </Link>
  );
};
