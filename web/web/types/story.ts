export interface Story {
  id?: number;
  shop_id: number;
  logo_img: string;
  title: string;
  product_uuid: string;
  product_title: string;
  url?: string;
  type?: "image" | "video";
  created_at: string;
  updated_at: string;
  shop_slug?: string;
  model_type: string;
  model_uuid: number;
  file_urls?: string[];
  active?: boolean;
}

export const getStoryType = (url: string): "image" | "video" => {
  const videoExtensions = ["mp4", "webm", "ogg", "mov", "avi", "mkv", "flv"];
  if (!url) return "image";
  const cleanUrl = url.split("?")[0].split("#")[0];
  const ext = cleanUrl.split(".").pop()?.toLowerCase() ?? "";
  return videoExtensions.includes(ext) ? "video" : "image";
};
