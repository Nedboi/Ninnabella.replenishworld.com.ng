import { create } from "zustand";
import { persist } from "zustand/middleware";
import { City, Country } from "@/types/global";

/** Default country: Nigeria (id 1) */
const DEFAULT_COUNTRY: Country = {
  id: 1,
  img: "",
  active: true,
  region_id: 0,
  translation: { id: 1, locale: "en", title: "Nigeria" },
  cities_count: 3,
  code: "NG",
  city: null,
};

/** Default city: Lagos (id 1) */
const DEFAULT_CITY: City = {
  id: 1,
  img: "",
  active: true,
  region_id: 0,
  translation: { id: 1, locale: "en", title: "Lagos" },
  cities_count: 0,
  code: "LOS",
  country_id: 1,
  city: null,
};

interface AddressState {
  country: Country | null;
  city: City | null;
  latitude: number | null;
  longitude: number | null;
  isCountrySelectModalOpen: boolean;
  updateCountry: (country: Country) => void;
  updateCity: (city: City | null | undefined) => void;
  updateLocation: (latitude: number, longitude: number) => void;
  deleteCountry: () => void;
  openCountrySelectModal: () => void;
  closeCountrySelectModal: () => void;
}

const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      country: DEFAULT_COUNTRY,
      city: DEFAULT_CITY,
      latitude: null,
      longitude: null,
      isCountrySelectModalOpen: false,
      updateCountry: (country) => set({ country }),
      updateCity: (city) => set({ city: city ?? null }),
      updateLocation: (latitude, longitude) => set({ latitude, longitude }),
      deleteCountry: () => set({ country: DEFAULT_COUNTRY, city: DEFAULT_CITY }),
      openCountrySelectModal: () => set({ isCountrySelectModalOpen: true }),
      closeCountrySelectModal: () => set({ isCountrySelectModalOpen: false }),
    }),
    {
      name: "address",
      // Bumped to 2 to clear stale persisted data (e.g. Uzbekistan/Tashkent)
      // from previous sessions and force the Nigeria/Lagos default once.
      version: 2,
      migrate: () =>
        ({
          country: DEFAULT_COUNTRY,
          city: DEFAULT_CITY,
          latitude: null,
          longitude: null,
          isCountrySelectModalOpen: false,
        }) as AddressState,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AddressState>;
        return {
          ...current,
          ...p,
          country: p.country ?? current.country,
          city: p.city ?? current.city,
          latitude: p.latitude ?? current.latitude,
          longitude: p.longitude ?? current.longitude,
        };
      },
    }
  )
);

export default useAddressStore;
