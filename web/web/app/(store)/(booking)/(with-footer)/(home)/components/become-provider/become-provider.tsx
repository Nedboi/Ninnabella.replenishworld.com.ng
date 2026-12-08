"use client";

import Link from "next/link";
import { Translate } from "@/components/translate";

const STATS = [
  { value: "2,000+", label: "providers.joined" },
  { value: "50K+", label: "bookings.monthly" },
  { value: "4.9★", label: "avg.rating" },
];

export const BecomeProvider = () => (
  <section className="px-4 pt-8 pb-2">
    <div className="mx-auto w-full max-w-7xl">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-white shadow-medium sm:px-10 sm:py-12">
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-white/10" />

        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              Join Our Network
            </span>
            <h2 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">
              <Translate value="turn.skills.into.income" />
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              <Translate value="join.provider.network" />
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
            <Link
              href="/be-seller"
              className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-soft transition hover:bg-white/90"
            >
              <Translate value="become.provider" />
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Translate value="explore.platform" />
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/80">
          <span className="font-semibold text-white">Register as:</span>
          <Link
            href="/sign-up?provider=independent_masseuse"
            className="underline hover:text-white"
          >
            Independent Masseuse
          </Link>
          <Link href="/sign-up?provider=taxi_driver" className="underline hover:text-white">
            Taxi Driver
          </Link>
          <Link href="/sign-up?provider=agent" className="underline hover:text-white">
            Agent (Shortlets)
          </Link>
          <Link
            href="/be-seller"
            className="underline hover:text-white"
          >
            <Translate value="spa.owner" />
          </Link>
        </div>

        <div className="relative z-10 mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-white/15 pt-6 text-center">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div className="text-xl font-bold sm:text-2xl">{stat.value}</div>
              <p className="mt-1 text-[11px] text-white/70 sm:text-xs">
                <Translate value={stat.label} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default BecomeProvider;
