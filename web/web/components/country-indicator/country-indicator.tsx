"use client";

import { useEffect, useState } from "react";
import useAddressStore from "@/global-store/address";
import LocationIcon from "@/assets/icons/location";
import { useMediaQuery } from "@/hook/use-media-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { usePathname, useRouter } from "next/navigation";
import { getCookie, setCookie } from "cookies-next";
import { captureUserLocation } from "@/lib/geolocation";

const CountryIndicator = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [locating, setLocating] = useState(false);
  const [showDialog, setShowDialog] = useState(getCookie("showCountryDialog") !== false);
  const { openCountrySelectModal, country, updateLocation } = useAddressStore();
  const isMobile = useMediaQuery("(max-width: 1024px)");
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setCookie("showCountryDialog", showDialog);
  }, [showDialog]);

  const handleUseMyLocation = async () => {
    setLocating(true);
    try {
      const { latitude, longitude } = await captureUserLocation();
      updateLocation(latitude, longitude);
      setCookie("user_latitude", latitude);
      setCookie("user_longitude", longitude);
      router.refresh();
    } catch (e: any) {
      // eslint-disable-next-line no-alert
      alert(e?.message || "Unable to get your location.");
    } finally {
      setLocating(false);
    }
  };

  if (!mounted || !country || isMobile) return null;

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <button
          onClick={openCountrySelectModal}
          className="border border-footerBg px-4 py-2 rounded-button"
        >
          <div className="flex flex-row items-center gap-x-2">
            <LocationIcon />
            {country?.translation?.title && (
              <span className="font-medium">{country?.translation?.title}</span>
            )}
          </div>
        </button>
        <button
          onClick={handleUseMyLocation}
          disabled={locating}
          className="border border-footerBg px-3 py-2 rounded-button text-xs font-medium disabled:opacity-50"
        >
          {locating ? "Locating…" : "Use my location"}
        </button>
      </div>
      {showDialog && pathname === "/" && (
        <div className="absolute dropdown-shadow bg-white px-4 py-5 max-w-[460px] w-96 rounded-button mt-2">
          <p className="font-medium text-sm mb-5">
            {`${t("We're showing you items that ship to")} ${country?.translation?.title}. ${t(
              "To see items that ship to a different country, change your delivery address."
            )}`}
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              color="white"
              size="small"
              className="border border-footerBg"
              onClick={() => setShowDialog(false)}
            >
              {t("dismiss")}
            </Button>
            <Button
              color="black"
              size="small"
              onClick={() => {
                setShowDialog(false);
                openCountrySelectModal();
              }}
            >
              Change Address
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryIndicator;
