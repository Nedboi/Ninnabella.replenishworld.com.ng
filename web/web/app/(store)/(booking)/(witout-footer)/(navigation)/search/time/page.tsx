"use client";

import { useState } from "react";
import { Translate } from "@/components/translate";
import { Types } from "@/context/search/search.reducer";
import dayjs from "dayjs";
import { Button } from "@/components/button";
import { useSearch } from "@/context/search";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { SectionHeader } from "@/components/design-system/section-header";
import { PremiumButton } from "@/components/design-system/premium-button";

interface TimeSlotProps {
  time: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
}

const TimeSlot = ({ time, label, selected, onSelect }: TimeSlotProps) => {
  return (
    <button
      onClick={onSelect}
      className={clsxJoin(
        "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-200",
        selected
          ? "border-warm-800 bg-warm-50 shadow-medium"
          : "border-border-soft bg-white hover:border-primary/50 hover:shadow-medium"
      )}
    >
      <span
        className={`text-head-sm font-bold ${selected ? "text-warm-800" : "text-text-heading"}`}
      >
        {time}
      </span>
      <span className={`text-[10px] ${selected ? "text-warm-800 font-medium" : "text-text-muted"}`}>
        {label}
      </span>
    </button>
  );
};

const timeSlots = [
  { time: "09:00", label: "Morning" },
  { time: "10:00", label: "Morning" },
  { time: "11:00", label: "Late Morning" },
  { time: "12:00", label: "Noon" },
  { time: "14:00", label: "Afternoon" },
  { time: "15:00", label: "Afternoon" },
  { time: "16:00", label: "Late Afternoon" },
  { time: "17:00", label: "Evening" },
  { time: "18:00", label: "Evening" },
  { time: "19:00", label: "Night" },
];

const SearchTime = () => {
  const { state, dispatch } = useSearch();
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedTime, setSelectedTime] = useState<string | null>(
    state.searchTime.time?.from || null
  );

  const handleSelect = (time: string) => {
    setSelectedTime(time);
    dispatch({
      type: Types.SetTime,
      payload: {
        from: time,
        to: dayjs(time, "HH:mm").add(1, "hour").format("HH:mm"),
      },
    });
  };

  return (
    <section className="xl:container px-4 pt-7 h-[calc(100svh-80px)] flex flex-col justify-between">
      <SectionHeader
        title={<Translate value="select.time" />}
        subtitle={<Translate value="choose.your.appointment.time" />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        {timeSlots.map((slot) => {
          const isSelected = selectedTime === slot.time;
          return (
            <TimeSlot
              key={slot.time}
              time={slot.time}
              label={slot.label}
              selected={isSelected}
              onSelect={() => handleSelect(slot.time)}
            />
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border-soft p-6 pb-[env(safe-area-inset-bottom)] shadow-fixedBooking">
        <PremiumButton
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selectedTime}
          onClick={() => router.push("/booking/payment")}
        >
          {t("continue")}
        </PremiumButton>
      </div>
    </section>
  );
};

import clsx from "clsx";

function clsxJoin(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export default SearchTime;
