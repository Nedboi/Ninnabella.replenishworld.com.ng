"use client";

import React from "react";
import Image from "next/image";
import { SectionHeader } from "@/components/design-system/section-header";
import { Translate } from "@/components/translate";
import Link from "next/link";

interface OfferCard {
  id: string;
  title: string | React.ReactNode;
  subtitle: string | React.ReactNode;
  image: string;
  href: string;
  badge?: string | React.ReactNode;
}

const offers: OfferCard[] = [
  {
    id: "spa-experiences",
    title: <Translate value="spa.experiences" />,
    subtitle: <Translate value="premium.spa.treatments" />,
    image: "/img/offers/spa.jpg",
    href: "/search?category_id=spa",
    badge: <Translate value="wellness" />,
  },
  {
    id: "massage-services",
    title: <Translate value="massage.services" />,
    subtitle: <Translate value="professional.therapists" />,
    image: "/img/offers/massage.jpg",
    href: "/search?category_id=masseuse",
    badge: <Translate value="relaxation" />,
  },
  {
    id: "independent-masseuses",
    title: <Translate value="independent.masseuses" />,
    subtitle: <Translate value="mobile.and.studio" />,
    image: "/img/offers/therapist.jpg",
    href: "/search?category_id=masseuse",
    badge: <Translate value="certified" />,
  },
  {
    id: "taxi-services",
    title: <Translate value="taxi.services" />,
    subtitle: <Translate value="rides.on.demand" />,
    image: "/img/offers/taxi.jpg",
    href: "/taxi",
    badge: <Translate value="transport" />,
  },
];

export const WhatWeOffer = () => (
  <section className="px-4 py-20 bg-surface">
    <div className="max-w-7xl mx-auto">
      <SectionHeader
        title={<Translate value="what.we.offer" />}
        subtitle={<Translate value="everything.you.need" />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {offers.map((offer) => (
          <Link key={offer.id} href={offer.href} className="group block">
            <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-white shadow-soft hover:shadow-medium hover:-translate-y-1 hover:border-primary/50 transition-all duration-300">
              <div className="aspect-[4/5] bg-surface-muted">
                <Image
                  src={offer.image}
                  alt={typeof offer.title === "string" ? offer.title : "offer"}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                {offer.badge && (
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm shadow-soft border border-white/50">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                      {typeof offer.badge === "string" ? offer.badge : "Tag"}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-start gap-2 mb-3">
                  <span className="text-warm-800 text-xs font-bold uppercase tracking-wider">
                    {typeof offer.badge === "string" ? offer.badge : "Spa"}
                  </span>
                </div>
                <h3 className="text-head-sm font-serif font-bold text-text-heading leading-tight mb-2 group-hover:text-warm-800 transition-colors">
                  {typeof offer.title === "string" ? offer.title : "Offer"}
                </h3>
                <p className="text-body-sm text-text-body leading-relaxed">
                  {typeof offer.subtitle === "string"
                    ? offer.subtitle
                    : "Discover our premium services"}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default WhatWeOffer;
