"use client";

import { useState } from "react";
import { Translate } from "@/components/translate";
import { DateSelect } from "@/components/search-field-core/date-select";
import { Types } from "@/context/search/search.reducer";
import dayjs from "dayjs";
import { Button } from "@/components/button";
import { useSearch } from "@/context/search";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { SectionHeader } from "@/components/design-system/section-header";
import { PremiumButton } from "@/components/design-system/premium-button";

interface DateCardProps {
  date: Date;
  label: string;
  selected: boolean;
  onSelect: () => void;
}

const DateCard = ({ date, label, selected, onSelect }: DateCardProps) => {
  const formatted = dayjs(date).format("ddd, MMM D");
  return (
    <button
      onClick={onSelect}
      className={clsxJoin(
        "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-200",
        selected
          ? "border-warm-800 bg-warm-50 shadow-medium"
          : "border-border-soft bg-white hover:border-primary/50 hover:shadow-medium"
      )}
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center mb-1 text-head-sm font-bold">
        {selected ? "text-warm-800 bg-warm-100" : "text-text-muted bg-white"}
      </div>
      <span
        className={`text-body-sm font-medium ${selected ? "text-text-heading" : "text-text-muted"}`}
      >
        {formatted}
      </span>
      <span className="text-[10px] text-text-muted">{label}</span>
    </button>
  );
};

const SearchDate = () => {
  const { state, dispatch } = useSearch();
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    state.date.query ? dayjs(state.date.query, "DD, MM YYYY").toDate() : null
  );

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = dayjs().add(i, "day").toDate();
    return {
      date: d,
      label: i === 0 ? t("today") : i === 1 ? t("tomorrow") : dayjs(d).format("ddd"),
    };
  });

  return (
    <section className="xl:container px-4 pt-7 h-[calc(100svh-80px)] flex flex-col justify-between">
      <SectionHeader
        title={<Translate value="select.date" />}
        subtitle={<Translate value="choose.your.appointment.date" />}
      />

      <div className="overflow-x-auto pb-4 flex gap-3">
        {dates.map((d, i) => {
          const isSelected = selectedDate && dayjs(d.date).isSame(selectedDate, "day");
          return (
            <DateCard
              key={i}
              date={d.date}
              label={d.label}
              selected={!!isSelected}
              onSelect={() => setSelectedDate(d.date)}
            />
          );
        })}
      </div>

      <div className="mt-8">
        <DateSelect
          onChange={(value) => {
            dispatch({
              type: Types.SetDate,
              payload: dayjs(value).format("DD, MM YYYY"),
            });
            setSelectedDate(dayjs(value).toDate());
          }}
          value={state.date.query ? dayjs(state.date.query, "DD, MM YYYY").toDate() : undefined}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border-soft p-6 pb-[env(safe-area-inset-bottom)] shadow-fixedBooking">
        <PremiumButton
          variant="primary"
          size="lg"
          fullWidth
          disabled={!state.date.query}
          onClick={() => router.push("/booking/time")}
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

export default SearchDate;
