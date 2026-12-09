import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";
import { Story } from "@/types/story";

export const staffStoryService = {
  /**
   * Upload story files (images/videos) and returns file URLs
   */
  uploadFiles: async (files: FileList | File[]): Promise<string[]> => {
    const formData = new FormData();
    Array.from(files).forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });

    const res = await fetch(`${BASE_URL}v1/dashboard/master/stories/upload`, {
      method: "POST",
      headers: {
        Authorization: getCookie("token") as string,
      },
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Failed to upload files");
    }

    const data = await res.json();
    return data.data || [];
  },

  /**
   * Create a story with uploaded file URLs
   */
  create: async (payload: {
    model_id: number;
    model_type: "staff";
    active?: boolean;
    file_urls: string[];
  }): Promise<Story> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/master/stories`, {
      method: "POST",
      headers: {
        Authorization: getCookie("token") as string,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Failed to create story");
    }

    return res.json();
  },

  /**
   * Get all stories for the current staff member
   */
  index: async (params?: Record<string, unknown>): Promise<Story[]> => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    const res = await fetch(
      `${BASE_URL}v1/dashboard/master/stories${query ? `?${query}` : ""}`,
      {
        headers: {
          Authorization: getCookie("token") as string,
        },
      },
    );

    if (!res.ok) {
      throw new Error("Failed to fetch stories");
    }

    return res.json();
  },

  /**
   * Delete a story by ID
   */
  destroy: async (id: number): Promise<void> => {
    const res = await fetch(`${BASE_URL}v1/dashboard/master/stories/delete`, {
      method: "DELETE",
      headers: {
        Authorization: getCookie("token") as string,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: [id] }),
    });

    if (!res.ok) {
      throw new Error("Failed to delete story");
    }
  },
};
