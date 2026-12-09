import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";
import { Story } from "@/types/story";

const getToken = (): string | undefined => {
  const token = getCookie("token") as string | undefined;
  if (!token) return undefined;
  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
};

export const vendorStoryService = {
  uploadFiles: async (files: FileList | File[]): Promise<string[]> => {
    const formData = new FormData();
    Array.from(files).forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });

    const res = await fetch(`${BASE_URL}v1/dashboard/seller/stories/upload`, {
      method: "POST",
      headers: {
        ...(getToken() ? { Authorization: getToken()! } : {}),
      },
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Failed to upload files");
    }

    const data = await res.json();
    return data?.data || [];
  },

  create: async (payload: {
    model_id: number;
    model_type: "shop" | "product" | "service";
    active?: boolean;
    file_urls: string[];
  }): Promise<Story> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/seller/stories`, {
      method: "POST",
      headers: {
        ...(getToken() ? { Authorization: getToken()! } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Failed to create story");
    }

    const data = await res.json();
    return data?.data || data;
  },

  index: async (params?: Record<string, unknown>): Promise<Story[]> => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    const res = await fetch(
      `${BASE_URL}v1/dashboard/seller/stories${query ? `?${query}` : ""}`,
      {
        headers: {
          ...(getToken() ? { Authorization: getToken()! } : {}),
        },
      },
    );

    if (!res.ok) {
      throw new Error("Failed to fetch stories");
    }

    const data = await res.json();
    return data?.data || [];
  },

  destroy: async (id: number): Promise<void> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/seller/stories/delete`, {
      method: "DELETE",
      headers: {
        ...(getToken() ? { Authorization: getToken()! } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: [id] }),
    });

    if (!res.ok) {
      throw new Error("Failed to delete story");
    }
  },
};
