"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { staffBookingService } from "@/services/staff-booking";
import { Button } from "@/components/button";
import Link from "next/link";
import { error, success } from "@/components/alert";
import { LoadingCard } from "@/components/loading";
import { Booking } from "@/types/booking";

export default function StaffBookingsPage() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await staffBookingService.list({ perPage: 20 });
      const payload: any = res as any;
      setBookings(Array.isArray(payload?.data) ? payload.data : payload?.data?.data || []);
    } catch (err: any) {
      error(err.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusUpdate = async (id: number, status: string) => {
    setUpdating(id);
    try {
      await staffBookingService.updateStatus(id, status);
      success("Booking status updated");
      await fetchBookings();
    } catch (err: any) {
      error(err.message || "Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const statusColors: Record<string, string> = {
    new: "bg-blue-50 text-blue-600",
    booked: "bg-amber-50 text-amber-600",
    progress: "bg-purple-50 text-purple-600",
    ended: "bg-emerald-50 text-emerald-600",
    canceled: "bg-red-50 text-red-600",
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/provider/masseuse" className="text-text-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">My Bookings</h1>
        </div>

        {loading ? (
          <LoadingCard centered />
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-border-soft">
            <p className="text-text-muted">No bookings yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl p-4 border border-border-soft">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {booking.user?.img ? (
                      <img src={booking.user.img} alt={booking.user.firstname} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-xs font-medium">
                        {booking.user?.firstname?.[0]}{booking.user?.lastname?.[0]}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-medium text-text-heading">
                        {booking.user?.firstname} {booking.user?.lastname}
                      </div>
                      <div className="text-xs text-text-muted">
                        {booking.service?.translation?.title || "Service"}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${statusColors[booking.status] || "bg-gray-50 text-gray-600"}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">
                    {booking.start_date ? new Date(booking.start_date).toLocaleString() : "â€”"}
                  </span>
                  <span className="font-bold text-text-heading">
                    {booking.total_price ? `â‚¦${booking.total_price.toLocaleString()}` : "â€”"}
                  </span>
                </div>
                {booking.status === "new" || booking.status === "booked" ? (
                  <div className="flex gap-2 mt-3">
                    <Button
                      onClick={() => handleStatusUpdate(booking.id, "progress")}
                      size="small"
                      disabled={updating === booking.id}
                      className="flex-1"
                    >
                      {updating === booking.id ? "..." : "Start"}
                    </Button>
                    <Button
                      onClick={() => handleStatusUpdate(booking.id, "canceled")}
                      size="small"
                      color="whiteOutlined"
                      disabled={updating === booking.id}
                      className="flex-1 text-red-600 border-red-100"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : booking.status === "progress" ? (
                  <div className="flex gap-2 mt-3">
                    <Button
                      onClick={() => handleStatusUpdate(booking.id, "ended")}
                      size="small"
                      disabled={updating === booking.id}
                      className="w-full"
                    >
                      {updating === booking.id ? "..." : "Complete"}
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

