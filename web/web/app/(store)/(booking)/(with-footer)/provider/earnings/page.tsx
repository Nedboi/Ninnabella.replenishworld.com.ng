"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { staffBookingService } from "@/services/staff-booking";
import { Button } from "@/components/button";
import Link from "next/link";
import { LoadingCard } from "@/components/loading";
import { Booking } from "@/types/booking";

export default function StaffEarningsPage() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await staffBookingService.list({ perPage: 50 });
      const payload: any = res as any;
      setBookings(Array.isArray(payload?.data) ? payload.data : payload?.data?.data || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const completedBookings = bookings.filter((b) => b.status === "ended");
  const totalEarnings = completedBookings.reduce((sum, b) => sum + (b.total_price || 0), 0);

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/provider/masseuse" className="text-text-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">Earnings</h1>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft mb-6">
          <div className="text-center">
            <p className="text-sm text-text-muted mb-1">Total Earnings</p>
            <p className="text-3xl font-bold text-text-heading">â‚¦{totalEarnings.toLocaleString()}</p>
            <p className="text-xs text-text-muted mt-1">{completedBookings.length} completed bookings</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-pulse rounded-full h-8 w-8 bg-surface-muted" />
          </div>
        ) : completedBookings.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-border-soft">
            <p className="text-text-muted">No completed bookings yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-text-heading mb-3">Completed Bookings</h2>
            {completedBookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl p-4 border border-border-soft flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-text-heading">
                    {booking.service?.translation?.title || "Service"}
                  </div>
                  <div className="text-xs text-text-muted">
                    {booking.user?.firstname} {booking.user?.lastname} Â· {booking.start_date ? new Date(booking.start_date).toLocaleDateString() : "â€”"}
                  </div>
                </div>
                <span className="font-bold text-text-heading">
                  â‚¦{(booking.total_price || 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
