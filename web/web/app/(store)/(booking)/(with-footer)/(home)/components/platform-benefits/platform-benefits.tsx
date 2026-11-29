"use client";

import { SectionHeader } from "@/components/design-system/section-header";
import { Translate } from "@/components/translate";

interface Benefit {
  icon: React.ReactElement;
  title: string | React.ReactNode;
  description: string | React.ReactNode;
}

const benefits: Benefit[] = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warm-800">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 15" />
      </svg>
    ),
    title: <Translate value="verified.professionals" />,
    description: <Translate value="all.therapists.verified" />,
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warm-800">
        <circle cx="12" cy="5" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="19" r="1" />
        <path d="M2 12.5C2 7.2 6.5 3.5 12 3.5s10 3.7 10 9c0 3.8-2.9 6.9-6.6 7.8" />
      </svg>
    ),
    title: <Translate value="location.discovery" />,
    description: <Translate value="spas.taxis.near.you" />,
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warm-800">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    title: <Translate value="easy.booking" />,
    description: <Translate value="few.taps.book" />,
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warm-800">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        <circle cx="12" cy="16" r="1" />
      </svg>
    ),
    title: <Translate value="secure.payments" />,
    description: <Translate value="safe.payment.methods" />,
  },
];

export const PlatformBenefits = () => {
  return (
    <section className="px-4 py-20">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          title={<Translate value="why.choose.us" />}
          subtitle={<Translate value="premium.experience" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => (
            <div key={index} className="p-6 rounded-2xl border border-border-soft bg-surface shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-primaryLight flex items-center justify-center text-warm-800 mb-5">
                {benefit.icon}
              </div>
              <h4 className="text-head-sm font-semibold text-text-heading mb-2">
                {typeof benefit.title === "string" ? benefit.title : "Feature"}
              </h4>
              <p className="text-body-sm text-text-body leading-relaxed">
                {typeof benefit.description === "string" ? benefit.description : "Description"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PlatformBenefits;
