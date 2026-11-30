"use client";

import { useState } from "react";
import { Translate } from "@/components/translate";
import { DateSelect } from "@/components/search-field-core/date-select";
import { Types } from "@/context/search/search.reducer";
import dayjs from "dayjs";
import { useSearch } from "@/context/search";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { SectionHeader } from "@/components/design-system/section-header";
import { PremiumButton } from "@/components/design-system/premium-button";
import clsx from "clsx";

interface DateCardProps {
  date: Date;
  label: string;
  selected: boolean;
  onSelect: () => void;
}

const DateCard = ({ date, label, selected, onSelect }: DateCardProps) => {
  const formatted = dayjs(date).format("ddd, MMM D");
  const dayNum = dayjs(date).format("D");
  return (
    <button
      onClick={onSelect}
      className={clsx(
        "flex min-w-[84px] flex-col items-center gap-1.5 rounded-2xl border p-3 transition-all duration-200 snap-start",
        selected
          ? "border-primary bg-primary/5 shadow-medium"
          : "border-border-soft bg-white hover:border-primary/50 hover:shadow-medium"
      )}
    >
      <div
        className={clsx(
          "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
          selected ? "bg-primary text-white" : "bg-surface-muted text-text-heading"
        )}
      >
        {dayNum}
      </div>
      <span
        className={clsx(
          "text-[11px] font-medium",
          selected ? "text-text-heading" : "text-text-muted"
        )}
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
    <section className="xl:container px-4 pt-7 h-[calc(100svh-80px)] flex flex-col justify-between pb-28">
      <SectionHeader
        title={<Translate value="select.date" />}
        subtitle={<Translate value="choose.your.appointment.date" />}
      />

      <div className="overflow-x-auto pb-4 flex gap-3 snap-x snap-mandatory">
        {dates.map((d) => {
          const isSelected = selectedDate && dayjs(d.date).isSame(selectedDate, "day");
          return (
            <DateCard
              key={dayjs(d.date).format("YYYY-MM-DD")}
              date={d.date}
              label={d.label}
              selected={!!isSelected}
              onSelect={() => setSelectedDate(d.date)}
            />
          );
        })}
      </div>

      <div className="mt-4">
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

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border-soft p-4 pb-[env(safe-area-inset-bottom)] shadow-fixedBooking">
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

export default SearchDate;
