"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { bookingService } from "@/services/booking";
import { Booking } from "@/types/booking";
import { Paginate } from "@/types/global";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-blue-50 text-blue-700 border-blue-200",
  on_a_way: "bg-indigo-50 text-indigo-700 border-indigo-200",
  arrived: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  canceled: "bg-red-50 text-red-700 border-red-200",
};

export default function BookingsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => bookingService.getAll({ lang: "en" }),
  });

  const bookings: Booking[] = (data as Paginate<Booking>)?.data || [];

  const formatPrice = (value: number | undefined) => {
    const n = Number(value);
    return Number.isFinite(n) ? `₦${n.toLocaleString("en-US")}` : "";
  };
  const bookingTitle = (booking: Booking) =>
    (booking.service_master as any)?.title ||
    booking.shop?.translation?.title ||
    `#${booking.id}`;
  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-text-muted">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">My Bookings</h1>
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-surface-muted animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-border-soft bg-white p-6 text-center text-sm text-text-muted">
            Failed to load your bookings. Please try again.
          </div>
        )}

        {!isLoading && !isError && bookings.length === 0 && (
          <div className="rounded-2xl border border-border-soft bg-white p-10 text-center">
            <p className="text-text-heading font-medium mb-2">No bookings yet</p>
            <p className="text-sm text-text-muted mb-4">
              Your appointments will appear here once you book a service.
            </p>
            <Link
              href="/search"
              className="inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
            >
              Explore services
            </Link>
          </div>
        )}

        {!isLoading && !isError && bookings.length > 0 && (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/bookings/${booking.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border-soft bg-white p-4 shadow-soft transition hover:shadow-medium"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="truncate text-sm font-semibold text-text-heading">
                      {bookingTitle(booking)}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${
                        STATUS_STYLES[booking.status] || "bg-gray-50 text-gray-600 border-gray-200"
                      }`}
                    >
                      {booking.status?.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted truncate">
                    {booking.master?.full_name || booking.shop?.translation?.title || ""}
                    {booking.start_date ? ` · ${booking.start_date}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-text-heading">
                    {formatPrice(booking.total_price ?? booking.price)}
                  </p>
                  <p className="text-[10px] text-text-muted">#{booking.id}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
