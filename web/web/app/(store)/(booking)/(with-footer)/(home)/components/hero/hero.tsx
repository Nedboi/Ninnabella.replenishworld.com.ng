"use client";

import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/brand/brand-logo";
import { NotificationCenter } from "@/components/notification-center";
import { ProfilePlaceholder } from "@/app/(store)/(booking)/components/profile-placeholder";
import useAddressStore from "@/global-store/address";
import useUserStore from "@/global-store/user";

/**
 * Homepage hero — brand header overlaid on a luxury spa photograph,
 * bold headline with pink accent, and room at the bottom for the
 * floating booking widget to overlap the hero edge.
 */
export const Hero = () => {
  const city = useAddressStore((state) => state.city);
  const country = useAddressStore((state) => state.country);
  const user = useUserStore((state) => state.user);

  const locationLabel =
    city?.translation?.title || country?.translation?.title || "Select location";

  return (
    <section className="relative overflow-hidden">
      {/* Hero background image */}
      <Image
        src="/img/hero-spa-massage.jpg"
        alt="Relaxing spa massage"
        fill
        className="object-cover"
        sizes="100vw"
        priority
      />
      {/* Readability gradients — stronger at top for the header, bottom for the headline */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black/55" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-28 pt-5">
        {/* Overlaid header */}
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Ninnabella home">
            <BrandLogo textClassName="text-white" />
          </Link>

          <div className="flex items-center gap-2.5">
            {/* Location selector */}
            <Link
              href="/delivery-location"
              className="flex items-center gap-1.5 rounded-full bg-white/95 py-2 pl-3 pr-2.5 text-[13px] font-semibold text-brand-ink backdrop-blur transition-colors hover:bg-white"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#390078" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="max-w-[90px] truncate">{locationLabel}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Link>

            {/* Notifications (existing popover center) */}
            <div className="[&_button]:!bg-white/95 [&_button]:!border-0 [&_button]:!shadow-sm [&_button]:rounded-full">
              <NotificationCenter />
            </div>

            {/* Profile avatar */}
            <Link href="/profile" aria-label="Profile" className="block h-10 w-10 overflow-hidden rounded-full ring-2 ring-white/80">
              {user?.img ? (
                <Image src={user.img} alt="Profile" width={40} height={40} className="h-full w-full object-cover" />
              ) : (
                <ProfilePlaceholder name={user?.firstname || "P"} size={40} />
              )}
            </Link>
          </div>
        </div>

        {/* Headline */}
        <h1 className="mt-9 max-w-[17rem] text-[2rem] font-extrabold leading-[1.12] tracking-tight text-white md:max-w-md md:text-5xl md:leading-[1.1]">
          Book beauty services <span className="text-brand-pink">in</span> your city
        </h1>
        <p className="mt-3 text-[15px] font-medium text-white/90">Spas. Masseuses. Rides.</p>
      </div>
    </section>
  );
};

export default Hero;
