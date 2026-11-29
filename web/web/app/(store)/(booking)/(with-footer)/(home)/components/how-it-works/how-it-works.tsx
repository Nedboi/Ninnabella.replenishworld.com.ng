"use client";

import Image from "next/image";
import { Translate } from "@/components/translate";
import { SectionHeader } from "@/components/design-system/section-header";

interface Step {
  step: number;
  title: string | JSX.Element;
  description: string | JSX.Element;
  image: string;
}

interface HowItWorksProps {
  steps: Step[];
  title: string | JSX.Element;
  subtitle: string | JSX.Element;
}

const spaSteps: Step[] = [
  {
    step: 1,
    title: <Translate value="search.nearby" />,
    description: <Translate value="find.spas.near.you" />,
    image: "/img/steps/search.jpg",
  },
  {
    step: 2,
    title: <Translate value="choose.your.spa" />,
    description: <Translate value="browse.treatments" />,
    image: "/img/steps/choose.jpg",
  },
  {
    step: 3,
    title: <Translate value="select.treatment.time" />,
    description: <Translate value="pick.appointment" />,
    image: "/img/steps/book.jpg",
  },
  {
    step: 4,
    title: <Translate value="confirm.booking" />,
    description: <Translate value="pay.securely" />,
    image: "/img/steps/confirm.jpg",
  },
];

const masseuseSteps: Step[] = [
  {
    step: 1,
    title: <Translate value="find.professional" />,
    description: <Translate value="browse.masseuses" />,
    image: "/img/steps/find.jpg",
  },
  {
    step: 2,
    title: <Translate value="view.profile" />,
    description: <Translate value="check.specialties" />,
    image: "/img/steps/profile.jpg",
  },
  {
    step: 3,
    title: <Translate value="select.service" />,
    description: <Translate value="choose.treatment" />,
    image: "/img/steps/service.jpg",
  },
  {
    step: 4,
    title: <Translate value="book.appointment" />,
    description: <Translate value="confirm.session" />,
    image: "/img/steps/book-masseuse.jpg",
  },
];

const taxiSteps: Step[] = [
  {
    step: 1,
    title: <Translate value="enter.pickup.dropoff" />,
    description: <Translate value="set.locations" />,
    image: "/img/steps/pickup.jpg",
  },
  {
    step: 2,
    title: <Translate value="select.vehicle" />,
    description: <Translate value="choose.category" />,
    image: "/img/steps/vehicle.jpg",
  },
  {
    step: 3,
    title: <Translate value="confirm.ride" />,
    description: <Translate value="review.fare" />,
    image: "/img/steps/confirm-taxi.jpg",
  },
  {
    step: 4,
    title: <Translate value="meet.driver" />,
    description: <Translate value="enjoy.ride" />,
    image: "/img/steps/meet.jpg",
  },
];

const HowItWorksBlock = ({ steps, title, subtitle }: HowItWorksProps) => (
  <div className="flex flex-col gap-8">
    <div className="flex flex-col gap-2">
      <h3 className="text-head-md font-serif font-bold text-text-heading">{title}</h3>
      <p className="text-body-sm text-text-muted">{subtitle}</p>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-8">
      {steps.map((step) => (
        <div key={step.step} className="flex flex-col items-center gap-4 relative">
          <div className="relative z-10 w-12 h-12 rounded-full bg-primaryLight flex items-center justify-center text-warm-800 font-bold text-head-sm shadow-soft">
            {step.step}
          </div>
          <div className="w-0 h-[2px] bg-border-soft hidden sm:block absolute top-[28px] left-[56px] right-[-28px]" />
          <Image
            src={step.image}
            alt={typeof title === "string" ? title : "step"}
            width={80}
            height={80}
            className="rounded-full object-cover shadow-soft"
          />
          <h4 className="text-head-sm font-semibold text-text-heading text-center">
            {typeof step.title === "string" ? step.title : "Step"}
          </h4>
          <p className="text-caption text-text-muted text-center leading-relaxed">
            {typeof step.description === "string" ? step.description : "Description"}
          </p>
        </div>
      ))}
    </div>
  </div>
);

export const HowItWorksSection = () => (
  <section className="px-4 py-20">
    <div className="max-w-7xl mx-auto">
      <SectionHeader
        title={<Translate value="how.it.works" />}
        subtitle={<Translate value="simple.booking.process" />}
      />

      <div className="grid lg:grid-cols-3 gap-16">
        <HowItWorksBlock
          steps={spaSteps}
          title={<Translate value="spa.bookings" />}
          subtitle={<Translate value="book.spa.appointment" />}
        />
        <HowItWorksBlock
          steps={masseuseSteps}
          title={<Translate value="masseuse.bookings" />}
          subtitle={<Translate value="book.independent.masseuse" />}
        />
        <HowItWorksBlock
          steps={taxiSteps}
          title={<Translate value="taxi.bookings" />}
          subtitle={<Translate value="book.taxi.ride" />}
        />
      </div>
    </div>
  </section>
);
