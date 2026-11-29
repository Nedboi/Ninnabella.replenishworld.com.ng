"use client";

import { Translate } from "@/components/translate";
import StarIcon from "@/assets/icons/star";
import Image from "next/image";
import clsx from "clsx";

interface Testimonial {
  name: string;
  role: string;
  rating: number;
  text: string;
  image: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Sarah Johnson",
    role: "Regular Customer",
    rating: 5,
    text: "Amazing service every time. The booking process is seamless and the professionals are top-notch.",
    image: "/img/testimonial-1.jpg",
  },
  {
    name: "Michael Chen",
    role: "First-time User",
    rating: 5,
    text: "Found a great spa nearby in minutes. The app-like experience on mobile made booking effortless.",
    image: "/img/testimonial-2.jpg",
  },
  {
    name: "Emily Rodriguez",
    role: "Spa Enthusiast",
    rating: 4,
    text: "Love the variety of services and the ability to see reviews before booking. Highly recommended!",
    image: "/img/testimonial-3.jpg",
  },
];

export const TrustSection = () => (
  <section className="px-4 py-6 md:py-12">
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-6 md:mb-10">
        <h2 className="text-xl font-bold text-text-heading mb-2 md:mb-3 leading-tight md:leading-normal">
          <Translate value="trusted.by.thousands" />
        </h2>
        <p className="text-sm md:body-base text-text-muted leading-relaxed">
          <Translate value="join.happy.customers" />
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6">
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.name}
            className="rounded-xl border border-border-soft bg-surface p-4 md:p-6 shadow-soft"
          >
            <div className="flex items-start gap-2 md:gap-3 mb-3 md:mb-4">
              <div className="flex-shrink-0">
                <Image
                  src={testimonial.image}
                  alt={testimonial.name}
                  width={36}
                  height={36}
                  className="rounded-full object-cover w-9 h-9 md:w-10 md:h-10"
                  priority
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-base font-semibold text-text-heading leading-none md:text-lg">
                    {testimonial.name}
                  </span>
                  <div className="flex -ml-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon
                        key={star}
                        size={12}
                        className={clsx(
                          testimonial.rating >= star ? "text-yellow-500" : "text-gray-200"
                        )}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-text-muted mt-1">{testimonial.role}</p>
              </div>
            </div>
            <p className="text-sm text-text-body leading-relaxed mt-2">"{testimonial.text}"</p>
          </div>
        ))}
      </div>

      <div className="mt-6 md:mt-10 flex items-center justify-center gap-1 md:gap-2 flex-wrap text-text-muted">
        <div className="flex items-center gap-1 md:gap-2">
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold leading-none md:text-sm">
            4.9
          </div>
          <span className="text-xs md:text-sm font-medium text-text-heading leading-none md:leading-normal">
            Average Rating
          </span>
        </div>
        <div className="w-px h-3 md:h-4 bg-border-soft" />
        <span className="text-xs md:text-sm">{testimonials.length} reviews</span>
        <div className="w-px h-3 md:h-4 bg-border-soft mx-1 md:mx-4" />
        <span className="text-xs md:text-sm">
          <Translate value="verified.professionals" />
        </span>
      </div>
    </div>
  </section>
);
