"use client";

import { Translate } from "@/components/translate";
import Link from "next/link";
import { SectionHeader } from "@/components/design-system/section-header";
import { PremiumButton } from "@/components/design-system/premium-button";

interface PaymentMethodCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  selected: boolean;
  onSelect: () => void;
}

export const PaymentMethodCard = ({
  id,
  name,
  description,
  icon,
  selected,
  onSelect,
}: PaymentMethodCardProps) => {
  return (
    <button
      onClick={onSelect}
      className={clsxJoin(
        "flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200",
        selected
          ? "border-warm-800 bg-warm-50 shadow-medium"
          : "border-border-soft bg-white hover:border-primary/50 hover:shadow-medium"
      )}
    >
      <div className="w-12 h-12 rounded-xl bg-surface muted flex items-center justify-center flex-shrink-0">
        <img src={icon} alt={name} width="32" height="32" className="object-contain" />
      </div>
      <div className="flex-1">
        <h4
          className={`text-head-sm font-bold ${selected ? "text-warm-800" : "text-text-heading"}`}
        >
          {name}
        </h4>
        <p className="text-body-sm text-text-muted">{description}</p>
      </div>
      {selected && (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-warm-800"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
};

interface PremiumPaymentPageProps {
  serviceName: string;
  providerName: string;
  date: string;
  time: string;
  price: number;
  onComplete: () => void;
}

export const PremiumPaymentPage = ({
  serviceName,
  providerName,
  date,
  time,
  price,
  onComplete,
}: PremiumPaymentPageProps) => {
  const [selectedMethod, setSelectedMethod] = useState<"card" | "wallet" | "cash">("card");

  const paymentMethods = [
    {
      id: "card",
      name: "Credit/Debit Card",
      description: "Visa, Mastercard, Verve",
      icon: "/img/icons/card.svg",
    },
    {
      id: "wallet",
      name: "Ondemand24 Wallet",
      description: "Pay with your wallet balance",
      icon: "/img/icons/wallet.svg",
    },
    {
      id: "cash",
      name: "Cash on Arrival",
      description: "Pay directly to the provider",
      icon: "/img/icons/cash.svg",
    },
  ];

  return (
    <section className="px-4 pt-7 pb-20 max-w-md mx-auto">
      <SectionHeader
        title={<Translate value="payment.method" />}
        subtitle={<Translate value="choose.how.to.pay" />}
      />

      <div className="space-y-3 mb-8">
        {paymentMethods.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <PaymentMethodCard
              key={method.id}
              {...method}
              selected={isSelected}
              onSelect={() => setSelectedMethod(method.id as any)}
            />
          );
        })}
      </div>

      {/* Order Summary */}
      <div className="bg-surface border border-border-soft rounded-2xl p-6 mb-8">
        <h4 className="text-head-sm font-bold text-text-heading mb-4">
          <Translate value="order.summary" />
        </h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-border-soft">
            <span className="text-body-sm text-text-body">{serviceName}</span>
            <span className="text-body-sm font-medium text-text-heading">{providerName}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border-soft">
            <span className="text-body-sm text-text-body"><Translate value="date" /></span>
            <span className="text-body-sm text-text-muted">{date}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border-soft">
            <span className="text-body-sm text-text-body"><Translate value="time" /></span>
            <span className="text-body-sm text-text-muted">{time}</span>
          </div>
          <div className="flex items-baseline gap-1 py-2">
            <span className="text-body-sm text-text-body"><Translate value="total" /></span>
            <span className="text-head-md font-serif font-bold text-text-heading">
              ₦{price.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <PremiumButton
        variant="primary"
        size="lg"
        fullWidth
        className="py-5 px-8 text-base font-semibold"
        onClick={onComplete}
      >
        <Translate value="confirm.payment" />
      </PremiumButton>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-muted">
        <span>🔒</span>
        <span><Translate value="secure.payment" /></span>
      </div>
    </section>
  );
};

import { useState } from "react";
import clsx from "clsx";

function clsxJoin(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export default PremiumPaymentPage;
