"use client";

import Link from "next/link";
import Image from "next/image";

interface CategoryCardProps {
  id: string | number;
  title: string;
  image: string;
  href: string;
  providerCount?: number;
  isActive?: boolean;
}

export const CategoryCard = ({
  id,
  title,
  image,
  href,
  providerCount,
  isActive = false,
}: CategoryCardProps) => {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2.5 min-w-[150px] group"
    >
      <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-border-soft transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-medium">
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {providerCount && (
          <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] font-medium px-2 py-0.5 rounded">
            {providerCount} providers
          </div>
        )}
      </div>
      <p className="text-body-sm font-medium text-text-heading leading-tight text-center">
        {title}
      </p>
    </Link>
  );
};
