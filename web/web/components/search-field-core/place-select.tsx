"use client";

import { useState } from "react";
import { useCombobox } from "downshift";
import ArrowLeftLineIcon from "remixicon-react/ArrowLeftLineIcon";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/input";
import { useSearch } from "@/context/search";
import { Types } from "@/context/search/search.reducer";
import { Button } from "@/components/button";
import LocationIcon from "@/assets/icons/location";
import SearchIcon from "@/assets/icons/search";
import clsx from "clsx";
import { SearchErrorMessage } from "./place-search-error-message";
import { NearbySearch } from "./nearby-search";
import useAddressStore from "@/global-store/address";
import { cityService } from "@/services/city";
import { City } from "@/types/global";

interface PlaceSelectProps {
  closeModal?: () => void;
  onSelect?: () => void;
}

export const PlaceSelect = ({ closeModal, onSelect }: PlaceSelectProps) => {
  const { t } = useTranslation();
  const { dispatch, state } = useSearch();
  const updateCity = useAddressStore((s) => s.updateCity);
  const [value, setValue] = useState(state.location.query || "");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const handleInput = (inputValue: string) => {
    setValue(inputValue);
    const q = inputValue.trim();
    if (!q) {
      dispatch({ type: Types.SetSearchPredictions, payload: { predictions: [], status: "" } });
      return;
    }
    cityService
      .getAll({ search: q, perPage: 10 })
      .then((res) => {
        const predictions = (res?.data || []).map((c: any) => ({
          id: String(c.id),
          name: {
            string: c.translation?.title || "",
            offset: 0,
            length: (c.translation?.title || "").length,
          },
          address: { string: c.translation?.title || "" },
          city: c as City,
        }));
        dispatch({
          type: Types.SetSearchPredictions,
          payload: { predictions, status: "OK" },
        });
      })
      .catch(() => {
        dispatch({
          type: Types.SetSearchPredictions,
          payload: { predictions: [], status: "ERROR" },
        });
      });
  };

  const { getInputProps, getItemProps, getMenuProps } = useCombobox({
    items: state.location.predictions || [],
    onInputValueChange: ({ inputValue }) => handleInput(inputValue || ""),
    itemToString: (item) => item?.name?.string || "",
    onSelectedItemChange: ({ selectedItem }) => {
      if (selectedItem) {
        setValue(selectedItem.name.string);
        setSelectedCity(selectedCity || (selectedItem as any).city);
      }
    },
    inputValue: value,
  });

  const handleSelectLocation = () => {
    if (selectedCity) updateCity(selectedCity);
    dispatch({ type: Types.SetLocation, payload: { query: value || "" } });
    closeModal?.();
  };

  return (
    <div
      className={clsx(
        "md:pt-6 md:px-5 h-full md:h-auto flex flex-col justify-between md:justify-start",
        !!closeModal && "pb-6"
      )}
    >
      <div>
        {!!closeModal && (
          <button className="md:flex items-center gap-2.5 text-base hidden" onClick={closeModal}>
            <ArrowLeftLineIcon size={24} />
            {t("back")}
          </button>
        )}
        <div className="mb-5 md:mt-5">
          <Input
            fullWidth
            leftIcon={<LocationIcon />}
            {...getInputProps()}
            label={t("search.services")}
            rightIcon={<NearbySearch onSuccess={(geoName) => setValue(geoName)} />}
          />
        </div>
        <ul {...getMenuProps()} className="flex flex-col gap-2">
          {state.location?.predictions && state?.location?.predictions?.length > 0
            ? state.location.predictions?.map((item, index) => (
                <li
                  key={item.id}
                  {...getItemProps({
                    item,
                    index,
                  })}
                  className="flex items-center gap-1"
                >
                  <div className="flex items-center justify-center w-10 h-10 aspect-square rounded-full border border-gray-link">
                    <SearchIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item?.name?.string}</p>
                    <p className="text-xs">{item?.address?.string}</p>
                  </div>
                </li>
              ))
            : null}
        </ul>
        <SearchErrorMessage status={state.location.status} />
      </div>
      <Button
        onClick={() => {
          handleSelectLocation();
          if (onSelect) {
            onSelect();
          }
        }}
        size="medium"
        color="black"
        fullWidth
        className="mt-10"
      >
        {t("search")}
      </Button>
    </div>
  );
};
