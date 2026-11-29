/* eslint-disable camelcase */
import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";

export interface Bank {
  id: number;
  code: string;
  name: string;
}

export interface BankAccountPayload {
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name?: string;
}

const authHeaders = () => ({
  Authorization: getCookie("token") as string,
  "Content-Type": "application/json",
});

export const vendorBankService = {
  /** List Nigerian banks */
  banks: async (): Promise<Bank[]> => {
    const res = await fetch(`${BASE_URL}v1/rest/banks`);
    if (!res.ok) throw new Error("Failed to load banks");
    const data = await res.json();
    return data.data || [];
  },

  /** Resolve account name via Flutterwave */
  resolve: async (
    account_number: string,
    bank_code: string
  ): Promise<{ account_name: string; account_number: string }> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/user/profile/bank-account/resolve`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ account_number, bank_code }),
    });
    const data = await res.json();
    if (!res.ok || data.status === false) {
      throw new Error(data.message || "Unable to resolve account");
    }
    return data.data;
  },

  /** Save the vendor's bank account */
  save: async (payload: BankAccountPayload): Promise<void> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/user/profile/bank-account`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to save bank account");
  },
};
