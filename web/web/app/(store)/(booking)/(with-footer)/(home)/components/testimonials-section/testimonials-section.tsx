"use client";

import { SectionHeader } from "@/components/design-system/section-header";
import { TestimonialCard } from "@/components/design-system/testimonial-card";
import { Translate } from "@/components/translate";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  image: string;
  location: string;
}

const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    role: "Regular Customer",
    rating: 5,
    text: "Amazing service every time. The booking process is seamless and the professionals are top-notch.",
    image: "/img/testimonials/sarah.jpg",
    location: "Lagos",
  },
  {
    id: "2",
    name: "Michael Chen",
    role: "First-time User",
    rating: 5,
    text: "Found a great spa nearby in minutes. The app-like experience on mobile made booking effortless.",
    image: "/img/testimonials/michael.jpg",
    location: "Abuja",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    role: "Spa Enthusiast",
    rating: 4,
    text: "Love the variety of services and the ability to see reviews before booking. Highly recommended!",
    image: "/img/testimonials/emily.jpg",
    location: "Port Harcourt",
  },
];

export const TestimonialsSection = () => (
  <section className="px-4 py-20 bg-surface">
    <div className="max-w-3xl mx-auto">
      <SectionHeader
        title={<Translate value="trusted.by.thousands" />}
        subtitle={<Translate value="join.happy.customers" />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <TestimonialCard key={t.id} {...t} />
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
