import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";
import { City, Paginate } from "@/types/global";

const buildUrlQueryParams = (url: string, params?: Record<string, any>) => {
  if (!params) return url;
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && typeof value !== "undefined") {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `${url}?${qs}` : url;
};

export const cityService = {
  getAll: async (params?: Record<string, any>): Promise<Paginate<City>> => {
    const res = await fetch(`${BASE_URL}${buildUrlQueryParams("v1/rest/cities", params)}`, {
      headers: { Authorization: getCookie("token") as string },
    });
    if (!res.ok) throw new Error("Failed to load cities");
    return res.json();
  },
};
