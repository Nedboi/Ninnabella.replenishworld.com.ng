"use client";

import { ReactNode, useState } from "react";
import { useRouter } from "next/navigation";
import { Translate } from "@/components/translate";
import HandHeartLineIcon from "remixicon-react/HandHeartLineIcon";
import TaxiLineIcon from "remixicon-react/TaxiLineIcon";
import SearchLineIcon from "remixicon-react/SearchLineIcon";
import MapPinLineIcon from "remixicon-react/MapPinLineIcon";
import CalendarLineIcon from "remixicon-react/CalendarLineIcon";
import TimeLineIcon from "remixicon-react/TimeLineIcon";

type Mode = "services" | "taxi";

interface FieldProps {
  icon: ReactNode;
  label: string;
  disabled?: boolean;
  children: ReactNode;
}

/**
 * Flat, modern field: icon + stacked label/control inside a single
 * light container. No harsh borders — just a soft focus ring.
 */
const Field = ({ icon, label, disabled, children }: FieldProps) => (
  <label
    className={`group flex items-center gap-3 rounded-2xl bg-surface-muted px-3.5 py-2.5 transition-all duration-200 focus-within:bg-purple-50 focus-within:ring-1 focus-within:ring-primary/30 ${
      disabled ? "opacity-40 pointer-events-none" : ""
    }`}
  >
    <span className="shrink-0 text-primary">{icon}</span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-[11px] font-medium leading-tight text-text-muted">{label}</span>
      {children}
    </span>
  </label>
);

const controlClasses =
  "w-full bg-transparent text-sm font-medium text-text-heading outline-none placeholder:font-normal placeholder:text-text-muted/70";

export const ServiceBookingWidget = () => {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("services");

  // Services mode selections (preserved when switching modes)
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  // Taxi mode selections (preserved when switching modes)
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [taxiDate, setTaxiDate] = useState("");
  const [taxiTime, setTaxiTime] = useState("");
  const [rideNow, setRideNow] = useState(true);

  const handleSubmit = () => {
    if (mode === "services") {
      const params = new URLSearchParams();
      if (service) params.set("category_id", service);
      if (location) params.set("query", location);
      if (date) params.set("date", date);
      if (time) params.set("time", time);
      router.push(`/search${params.size ? `?${params.toString()}` : ""}`);
    } else {
      const params = new URLSearchParams();
      if (pickup) params.set("pickup", pickup);
      if (destination) params.set("destination", destination);
      if (!rideNow && taxiDate) params.set("date", taxiDate);
      if (!rideNow && taxiTime) params.set("time", taxiTime);
      router.push(`/taxi${params.size ? `?${params.toString()}` : ""}`);
    }
  };

  const toggleRideNow = () => {
    setRideNow((prev) => {
      const next = !prev;
      if (next) {
        setTaxiDate("");
        setTaxiTime("");
      }
      return next;
    });
  };

  return (
    <section className="relative z-[50] -mt-16 px-4">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-border-soft bg-white p-4 shadow-soft md:max-w-2xl md:p-6">
        {/* Centered mode toggle */}
        <div className="mb-5 flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1">
            <button
              type="button"
              aria-pressed={mode === "services"}
              onClick={() => setMode("services")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                mode === "services"
                  ? "bg-primary text-white"
                  : "text-text-muted hover:text-text-heading"
              }`}
            >
              <HandHeartLineIcon size={18} />
              <Translate value="services" />
            </button>
            <button
              type="button"
              aria-pressed={mode === "taxi"}
              onClick={() => setMode("taxi")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                mode === "taxi"
                  ? "bg-primary text-white"
                  : "text-text-muted hover:text-text-heading"
              }`}
            >
              <TaxiLineIcon size={18} />
              <Translate value="taxi" />
            </button>
          </div>
        </div>
        {/* Services mode */}
        {mode === "services" && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Field icon={<SearchLineIcon size={20} />} label="Service">
              <select
                className={controlClasses}
                value={service}
                onChange={(e) => setService(e.target.value)}
              >
                <option value="">What service are you looking for?</option>
                <option value="spa">Spa Services</option>
                <option value="masseuse">Massage Therapists</option>
              </select>
            </Field>
            <Field icon={<MapPinLineIcon size={20} />} label="Location">
              <input
                type="text"
                className={controlClasses}
                placeholder="Enter your location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Field>
            <Field icon={<CalendarLineIcon size={20} />} label="Select date">
              <input
                type="date"
                className={controlClasses}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
            <Field icon={<TimeLineIcon size={20} />} label="Select time">
              <input
                type="time"
                className={controlClasses}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </Field>
          </div>
        )}

        {/* Taxi mode */}
        {mode === "taxi" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Field icon={<MapPinLineIcon size={20} />} label="Pickup">
                <input
                  type="text"
                  className={controlClasses}
                  placeholder="Pickup location"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                />
              </Field>
              <Field icon={<MapPinLineIcon size={20} />} label="Destination">
                <input
                  type="text"
                  className={controlClasses}
                  placeholder="Where to?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </Field>
              <Field icon={<CalendarLineIcon size={20} />} label="Date" disabled={rideNow}>
                <input
                  type="date"
                  className={controlClasses}
                  value={taxiDate}
                  disabled={rideNow}
                  onChange={(e) => setTaxiDate(e.target.value)}
                />
              </Field>
              <Field icon={<TimeLineIcon size={20} />} label="Time" disabled={rideNow}>
                <input
                  type="time"
                  className={controlClasses}
                  value={taxiTime}
                  disabled={rideNow}
                  onChange={(e) => setTaxiTime(e.target.value)}
                />
              </Field>
            </div>

            {/* Immediate ride option */}
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                aria-pressed={rideNow}
                onClick={toggleRideNow}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  rideNow
                    ? "bg-primary text-white"
                    : "bg-surface-muted text-text-muted hover:text-text-heading"
                }`}
              >
                <TimeLineIcon size={14} />
                Now
              </button>
            </div>
          </>
        )}

        {/* CTA */}
        <button
          type="button"
          onClick={handleSubmit}
          className="mt-4 w-full rounded-2xl bg-primary py-3.5 text-base font-semibold text-white transition-colors duration-200 hover:bg-purple-800 active:bg-purple-900"
        >
          {mode === "taxi" ? (
            <Translate value="find.taxi" />
          ) : (
            <Translate value="search.providers" />
          )}
        </button>
      </div>
    </section>
  );
};

export default ServiceBookingWidget;
