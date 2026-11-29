"use client";

import Image from "next/image";
import Link from "next/link";
import { Translate } from "@/components/translate";
import { Button } from "@/components/button";
import { SectionHeader } from "@/components/design-system/section-header";
import { PremiumButton } from "@/components/design-system/premium-button";

interface ShopHeroProps {
  name: string;
  description?: string;
  image: string;
  rating: number;
  reviewCount: number;
  location: string;
  verified?: boolean;
  href: string;
}

export const ShopHero = ({
  name,
  description,
  image,
  rating,
  reviewCount,
  location,
  verified = false,
  href,
}: ShopHeroProps) => {
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.floor(rating));

  return (
    <section className="relative px-4 py-12 overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-warm-50/40 to-surface" />

      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden border border-border-soft bg-surface shadow-soft">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />

          {/* Verified badge */}
          {verified && (
            <div className="absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-soft border border-white/50">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs font-semibold text-warm-800 uppercase tracking-wider">
                Verified
              </span>
            </div>
          )}

          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-warm-800 bg-warm-100 px-2 py-0.5 rounded-full">
                    Spa
                  </span>
                  {verified && <span className="w-2 h-2 rounded-full bg-green-500" />}
                </div>
                <h1 className="display-md font-serif font-bold text-white leading-tight mb-2">
                  {name}
                </h1>
                <p className="text-body-sm text-white/90">{location}</p>
              </div>
              <div className="flex items-center gap-4 text-white">
                <div className="flex items-center gap-1 text-white">
                  {stars.map((_, i) => (
                    <svg
                      key={i}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="text-yellow-400"
                    >
                      <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.416 3.967 1.48-8.279-6.064-5.828 8.332-1.151z" />
                    </svg>
                  ))}
                  <span className="font-semibold">{rating}</span>
                  <span className="text-white/80">({reviewCount} reviews)</span>
                </div>
                <Link href={href} className="ml-auto">
                  <PremiumButton variant="outline" size="lg" color="white">
                    <Translate value="book.now" />
                  </PremiumButton>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {description && (
          <div className="mt-8 max-w-2xl mx-auto text-center">
            <p className="text-body-lg text-text-body leading-relaxed italic">{description}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ShopHero;
