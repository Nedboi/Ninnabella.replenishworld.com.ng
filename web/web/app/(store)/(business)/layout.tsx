import { globalService } from "@/services/global";
import { parseSettings } from "@/utils/parse-settings";
import React from "react";
import { Footer } from "@/components/footer";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Header } from "@/components/header";

const BusinessPagesLayout = async ({ children }: { children: React.ReactNode }) => {
  const settings = await globalService.settings();
  const parsedSettings = parseSettings(settings?.data);
  return (
    <div className="overflow-x-hidden pb-24 md:pb-0">
      <Header settings={parsedSettings} showLinks showBusinessButton={false} />
      {children}
      {/* Footer on desktop, Bottom nav bar on mobile */}
      <Footer settings={parsedSettings} className="hidden md:block" />
      <BottomNavigation className="md:hidden" />
    </div>
  );
};

export default BusinessPagesLayout;
