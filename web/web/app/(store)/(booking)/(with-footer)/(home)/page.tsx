import { cookies } from "next/headers";
import { Translate } from "@/components/translate";
import { globalService } from "@/services/global";
import { parseSettings } from "@/utils/parse-settings";
import storyService from "@/services/story";
import Link from "next/link";
import { Header } from "@/components/header";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Footer } from "@/components/footer/footer";
import { AuthRedirect } from "@/components/auth-redirect/auth-redirect";
import Stories from "@/app/(store)/(booking)/components/stories";
import { Hero } from "./components/hero/hero";
import { ServiceBookingWidget } from "./components/service-booking-widget";
import { SpaServicesCarousel } from "./components/spa-services-carousel";
import { MassageServicesCarousel } from "./components/massage-services-carousel/massage-services-carousel";
import { SpaDirectoryCarousel } from "./components/spa-directory-carousel";
import { MasseusesCarousel } from "./components/masseuses-carousel";
import { TrendingRides } from "./components/trending-rides";
import { ShortletsCarousel } from "./components/shortlets-carousel/shortlets-carousel";
import { BecomeProvider } from "./components/become-provider/become-provider";
import { PwaInstallBanner } from "@/components/pwa-install-banner/pwa-install-banner";

const HomePage = async () => {
  const lang = cookies().get("lang")?.value || "en";
  // Server fetches must never crash the page: if the backend is unreachable
  // from the serverless runtime, degrade to empty settings/stories and let
  // the client-side carousels load data in the browser instead.
  const settings = await globalService.settings().catch((e) => {
    // eslint-disable-next-line no-console
    console.error("[NinnaBella API] home settings failed:", e);
    return undefined;
  });
  const parsedSettings = parseSettings(settings?.data);
  const stories = await storyService.getAll({ lang }).catch((e) => {
    // eslint-disable-next-line no-console
    console.error("[NinnaBella API] home stories failed:", e);
    return undefined;
  });

  return (
    <div className="bg-white min-h-[100svh]">
      {/* Global header — desktop only (hero carries the mobile header) */}
      <div className="hidden md:block">
        <Header isHidden={false} showLinks settings={parsedSettings} borderBottom />
      </div>
      <AuthRedirect />

      {/* 1. Header + Hero */}
      <Hero />

      {/* 2. Floating booking widget (overlaps hero) */}
      <ServiceBookingWidget />

      {/* 3. Stories */}
      <section className="px-4 pt-5">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-1 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-brand-ink">Stories</h2>
              <p className="text-[13px] text-brand-muted">Real experiences. Real people.</p>
            </div>
            <Link
              href="/stories"
              className="flex items-center gap-1 text-[13px] font-semibold text-primary"
            >
              <Translate value="see.all" />
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </Link>
          </div>
          {!!stories?.length && <Stories data={stories} buttonVariant="2" />}
        </div>
      </section>

      {/* 4. Spa Services */}
      <SpaServicesCarousel />

      {/* 4b. Massage Services */}
      <MassageServicesCarousel />

      {/* 5. Spa directory */}
      <SpaDirectoryCarousel />

      {/* 6. Masseuses */}
      <MasseusesCarousel />

      {/* 7. Trending Rides */}
      <TrendingRides />

      {/* 7b. Shortlets */}
      <ShortletsCarousel />

      {/* 8. Become a Provider */}
      <BecomeProvider />

      {/* Footer (desktop) */}
      <Footer settings={parsedSettings} className="hidden md:block" />

      {/* Spacer so the fixed bottom nav never covers the last section */}
      <div className="h-24 md:hidden" />

      {/* PWA install banner (shows once) */}
      <PwaInstallBanner />

      {/* 8. Bottom navigation (mobile) */}
      <BottomNavigation className="md:hidden" />
    </div>
  );
};

export default HomePage;
