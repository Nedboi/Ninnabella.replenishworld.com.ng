"use client";

import Image from "next/image";
import Link from "next/link";
import { Translate } from "@/components/translate";
import { createRatingText } from "@/utils/create-rating-text";
import clsx from "clsx";

interface BookingServiceCardProps {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  image: string;
  selected: boolean;
  onSelect: () => void;
}

export const BookingServiceCard = ({
  id,
  name,
  description,
  price,
  duration,
  image,
  selected,
  onSelect,
}: BookingServiceCardProps) => {
  return (
    <button
      onClick={onSelect}
      className={clsx(
        "relative overflow-hidden rounded-3xl border border-border-soft bg-white p-4 shadow-soft transition-all duration-300",
        selected
          ? "border-warm-800 bg-warm-50 shadow-medium"
          : "hover:border-primary/50 hover:shadow-medium hover:-translate-y-1"
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-surface-muted flex-shrink-0">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 200px"
          />
          {selected && (
            <div className="absolute top-2 right-2 bg-warm-800 text-white rounded-full p-1.5">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-1 mb-1">
            <h4 className="text-head-sm font-serif font-bold text-text-heading">{name}</h4>
            <span className="text-sm font-medium text-warm-800">₦{price.toLocaleString()}</span>
          </div>
          {description && (
            <p className="text-body-sm text-text-muted line-clamp-2 mb-3">{description}</p>
          )}
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>⏱️ {duration} min</span>
            <span>•</span>
            <span>{selected ? "Selected" : "Select"}</span>
          </div>
        </div>
      </div>
    </button>
  );
};

export default BookingServiceCard;
