import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";

export interface CheckoutParams {
  amount: number;
  model_type?: string;
  model_id?: string | number;
  title?: string;
  service_master_id?: number;
}

export const checkoutService = {
  /** Initiate a Flutterwave payment and return the hosted payment URL. */
  initiate: async (params: CheckoutParams): Promise<string> => {
    const res = await fetch(`${BASE_URL}v1/rest/checkout`, {
      method: "POST",
      headers: {
        Authorization: getCookie("token") as string,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok || data?.status === false) {
      throw new Error(data?.message || "Payment initiation failed");
    }
    const url = data?.data?.url;
    if (!url) throw new Error("Payment link not returned");
    return url;
  },
};
