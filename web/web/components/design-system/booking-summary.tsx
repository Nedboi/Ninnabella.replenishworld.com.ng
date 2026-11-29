"use client";

import { Translate } from "@/components/translate";
import Link from "next/link";
import { PremiumButton } from "@/components/design-system/premium-button";

interface BookingSummaryProps {
  serviceName: string;
  providerName: string;
  date: string;
  time: string;
  price: number;
  onCheckout: () => void;
}

export const BookingSummary = ({
  serviceName,
  providerName,
  date,
  time,
  price,
  onCheckout,
}: BookingSummaryProps) => {
  return (
    <div className="bg-white border border-border-soft rounded-2xl shadow-soft p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primaryLight flex items-center justify-center text-warm-800 flex-shrink-0">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-warm-800"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-caption font-medium text-text-muted uppercase tracking-wider mb-1">
            <Translate value="booking.summary" />
          </p>
          <h4 className="text-head-sm font-serif font-bold text-text-heading leading-tight mb-1">
            {serviceName}
          </h4>
          <p className="text-body-sm text-text-body">{providerName}</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between py-2 border-b border-border-soft">
          <span className="text-body-sm text-text-body"><Translate value="date" /></span>
          <span className="text-body-sm font-medium text-text-heading">{date}</span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-border-soft">
          <span className="text-body-sm text-text-body"><Translate value="time" /></span>
          <span className="text-body-sm font-medium text-text-heading">{time}</span>
        </div>
        <div className="flex items-center justify-between py-2">
          <span className="text-body-sm text-text-body"><Translate value="total" /></span>
          <span className="text-head-md font-serif font-bold text-text-heading">
            ₦{price.toLocaleString()}
          </span>
        </div>
      </div>

      <PremiumButton
        variant="primary"
        size="lg"
        fullWidth
        className="py-5 px-8 text-base font-semibold"
        onClick={onCheckout}
      >
        <Translate value="proceed.to.checkout" />
      </PremiumButton>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-muted">
        <span>🔒</span>
        <span><Translate value="secure.payment" /></span>
      </div>
    </div>
  );
};

export default BookingSummary;
