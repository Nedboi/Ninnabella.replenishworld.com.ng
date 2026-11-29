"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { vendorBankService, Bank } from "@/services/vendor-bank";
import { userService } from "@/services/user";
import useUserStore from "@/global-store/user";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { error, success } from "@/components/alert";

export default function PayoutSettingsPage() {
  const user = useUserStore((state) => state.user);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [resolving, setResolving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);

  useEffect(() => {
    vendorBankService
      .banks()
      .then(setBanks)
      .catch(() => setBanks([]));
    if (user?.bank_code) setBankCode(user.bank_code);
    if (user?.account_number) setAccountNumber(user.account_number);
    if (user?.account_name) setAccountName(user.account_name);
    if (user?.whatsapp_number) setWhatsappNumber(user.whatsapp_number);
  }, [user]);

  const selectedBank = banks.find((b) => b.code === bankCode);

  const handleResolve = async () => {
    if (!bankCode || !accountNumber) {
      error("Select a bank and enter account number");
      return;
    }
    setResolving(true);
    try {
      const res = await vendorBankService.resolve(accountNumber, bankCode);
      setAccountName(res.account_name);
      success("Account verified");
    } catch (e: any) {
      error(e.message || "Unable to resolve account");
    } finally {
      setResolving(false);
    }
  };

  const handleSave = async () => {
    if (!bankCode || !accountNumber) {
      error("Select a bank and enter account number");
      return;
    }
    setSaving(true);
    try {
      await vendorBankService.save({
        bank_code: bankCode,
        bank_name: selectedBank?.name || "",
        account_number: accountNumber,
        account_name: accountName || undefined,
      });
      success("Bank account saved");
    } catch (e: any) {
      error(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveWhatsapp = async () => {
    if (!whatsappNumber) {
      error("Enter your WhatsApp number");
      return;
    }
    setSavingWhatsapp(true);
    try {
      await userService.update({
        firstname: user?.firstname,
        lastname: user?.lastname,
        whatsapp_number: whatsappNumber,
      });
      success("WhatsApp number saved");
    } catch (e: any) {
      error(e.message || "Failed to save WhatsApp number");
    } finally {
      setSavingWhatsapp(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-2xl">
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
          <h1 className="text-xl font-bold text-text-heading">Payout Settings</h1>
        </div>

        <div className="bg-white border border-border-soft rounded-2xl p-6 shadow-soft space-y-5">
          <p className="text-sm text-text-muted">
            Add your Nigerian bank account to receive payouts. Funds are collected by the admin via
            Flutterwave and split to you after commission.
          </p>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-brand-ink">Bank</span>
            <select
              aria-label="Bank"
              value={bankCode}
              onChange={(e) => {
                setBankCode(e.target.value);
                setAccountName("");
              }}
              className="w-full rounded-2xl border border-gray-inputBorder bg-white px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select your bank</option>
              {banks.map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Account Number"
            value={accountNumber}
            onChange={(e) => {
              setAccountNumber(e.target.value);
              setAccountName("");
            }}
            placeholder="0123456789"
            fullWidth
          />

          <Button type="button" color="black" fullWidth loading={resolving} onClick={handleResolve}>
            Verify Account
          </Button>

          {accountName && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
              Account Name: <strong>{accountName}</strong>
            </div>
          )}

          <Button type="button" fullWidth loading={saving} onClick={handleSave}>
            Save Bank Account
          </Button>
        </div>

        <div className="bg-white border border-border-soft rounded-2xl p-6 shadow-soft space-y-5 mt-6">
          <p className="text-sm text-text-muted">
            Add your WhatsApp number to receive booking and payout notifications.
          </p>
          <Input
            label="WhatsApp Number"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="+2348012345678"
            fullWidth
          />
          <Button type="button" fullWidth loading={savingWhatsapp} onClick={handleSaveWhatsapp}>
            Save WhatsApp Number
          </Button>
        </div>
      </div>
    </div>
  );
}
