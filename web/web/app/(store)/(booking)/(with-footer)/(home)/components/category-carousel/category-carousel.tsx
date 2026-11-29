"use client";

import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { SectionHeader } from "@/components/design-system/section-header";
import { Translate } from "@/components/translate";

interface CategoryItem {
  id: string;
  title: string;
  image: string;
  href: string;
  color?: string;
}

const categories: CategoryItem[] = [
  {
    id: "spa",
    title: "Spas",
    image: "/img/categories/spa.jpg",
    href: "/search?category_id=spa",
    color: "bg-primaryLight text-warm-800 border border-primary/20",
  },
  {
    id: "masseuse",
    title: "Masseuses",
    image: "/img/categories/massage.jpg",
    href: "/search?category_id=masseuse",
    color: "bg-emerald-50 text-emerald-700 border border-emerald/20",
  },
  {
    id: "taxi",
    title: "Taxi Services",
    image: "/img/categories/taxi.jpg",
    href: "/taxi",
    color: "bg-blue-50 text-blue-700 border border-blue/20",
  },
];

export const CategoryCarousel = () => (
  <section className="px-4 py-16 bg-surface">
    <div className="max-w-7xl mx-auto">
      <SectionHeader
        title={<Translate value="service.categories" />}
        subtitle={<Translate value="choose.your.service" />}
      />

      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
        {/* Category Cards Grid (desktop) / Carousel (mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} href={cat.href} className="group relative">
              <div className="aspect-square rounded-3xl overflow-hidden border border-border-soft bg-surface shadow-soft hover:shadow-medium hover:-translate-y-1 hover:border-primary/50 transition-all duration-300">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <span
                    className={clsx(
                      "inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
                      cat.color
                    )}
                  >
                    {cat.title}
                  </span>
                </div>
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-head-sm font-semibold text-text-heading group-hover:text-warm-800 transition-colors">
                  {cat.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile carousel indicator */}
        <div className="lg:hidden mt-4 flex justify-center gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={clsx(
                "w-2 h-2 rounded-full transition-colors duration-300",
                i === 0 ? "bg-warm-800" : "bg-border-soft"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default CategoryCarousel;
