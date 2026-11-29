"use client";

import Image from "next/image";

interface TestimonialCardProps {
  id: string | number;
  name: string;
  role?: string;
  rating: number;
  text: string;
  image?: string;
  location?: string;
}

export const TestimonialCard = ({
  id,
  name,
  role,
  rating,
  text,
  image,
  location,
}: TestimonialCardProps) => {
  const stars = Array.from({ length: 5 }, (_, i) => i < rating);

  return (
    <div className="bg-surface border border-border-soft rounded-2xl p-6 shadow-soft">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          {image ? (
            <Image
              src={image}
              alt={name}
              width={40}
              height={40}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-surface-muted flex items-center justify-center text-warm-800 font-bold text-sm">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <p className="text-head-sm font-semibold text-text-heading leading-tight">
              {name}
            </p>
            <p className="text-caption text-text-muted">
              {role || ""} {location ? `• ${location}` : ""}
            </p>
          </div>
          <div className="flex gap-0.5">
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
          </div>
        </div>
        <p className="text-body-base text-text-body leading-relaxed italic">
          “{text}”
        </p>
      </div>
    </div>
  );
};
