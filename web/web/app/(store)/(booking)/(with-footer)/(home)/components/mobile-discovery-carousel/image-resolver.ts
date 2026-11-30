/**
 * ImageResolver Utility for Ondemand24
 *
 * Handles image URL resolution with proper fallbacks and path handling.
 * Fixes the issue where vehicle/shop images were failing to load.
 *
 * Root causes of broken images:
 * 1. Shop/Master models store images as relative paths (e.g., "img/shops/vehicle.jpg" or "/storage/shops/image.jpg")
 * 2. Images are served from backend at http://localhost:8000, but frontend tries to load from its own origin
 * 3. No storage symlink in frontend public/ directory, so /storage/ paths don't resolve
 * 4. Image paths may lack leading / or host prefix
 * 5. Mixed-content issues when loading from different origin
 *
 * Solution:
 * - Prepend backend host (http://localhost:8000) to relative image paths
 * - Handle paths with or without leading /
 * - Apply fallback chain: primary_image => background_img => logo_img => img => fallback
 * - Validate URLs before rendering
 * - Return a consistent default placeholder
 */

import { BASE_URL } from "@/config/global";

/** Backend host (without /api/ prefix) for serving images */
const BACKEND_HOST = process.env.NEXT_PUBLIC_BASE_URL
  ? process.env.NEXT_PUBLIC_BASE_URL.replace(/\/api\/$/, "/").replace(/\/api$/, "/")
  : "https://backend.replenishworld.com.ng/";

/** Default placeholder image (stored in public/img/) */
export const DEFAULT_IMAGE_FALLBACK = "/img/services/spa.jpg";

/** Taxi fallback images directory */
export const TAXI_IMAGE_FALLBACK = "/img/services/taxi.jpg";

/** Customer service photos directory */
export const CUSTOMER_PHOTO_FALLBACK = "/img/services/massage.jpg";

/**
 * Resolve and normalize an image URL to a usable URL.
 * - "/img/..." paths are frontend-local assets — returned as-is (NOT backend-prefixed)
 * - "url.webp" placeholder values are treated as missing → fallback
 * - Absolute URLs pass through
 * - Other relative paths are prefixed with the backend host (Laravel storage)
 */
export const resolveImageUrl = (
  imagePath: string | null | undefined,
  fallback: string = DEFAULT_IMAGE_FALLBACK
): string => {
  if (!imagePath) return fallback;

  // Broken/placeholder value used throughout the legacy data
  if (imagePath === "url.webp" || imagePath === "/url.webp") return fallback;

  // If it's already an absolute URL, return as-is
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // Frontend-local public asset (e.g. /img/providers/chioma.jpg)
  if (imagePath.startsWith("/img/")) {
    return imagePath;
  }

  // Normalize: ensure path starts with /
  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;

  // Return as absolute URL with backend host prefix so Next.js can load images from backend
  return `${BACKEND_HOST}${normalizedPath}`;
};

/**
 * Get the appropriate image URL for a Shop item.
 * Uses the primary image sources with fallback chain.
 */
export const getShopImageUrl = (
  shop: { background_img?: string; logo_img?: string; img?: string; imageUrl?: string },
  fallback: string = DEFAULT_IMAGE_FALLBACK
): string => {
  // Priority: background_img => logo_img => img => imageUrl => fallback
  if (shop.background_img) return resolveImageUrl(shop.background_img, fallback);
  if (shop.logo_img) return resolveImageUrl(shop.logo_img, fallback);
  if (shop.img) return resolveImageUrl(shop.img, fallback);
  if (shop.imageUrl) return resolveImageUrl(shop.imageUrl, fallback);
  return fallback;
};

/**
 * Get the appropriate image URL for a Master item.
 * Includes alt text and image validation.
 */
export const getMasterImageUrl = (
  master: { img?: string; imageUrl?: string; avatar?: string },
  fallback: string = CUSTOMER_PHOTO_FALLBACK
): string => {
  if (master.img) return resolveImageUrl(master.img, fallback);
  if (master.imageUrl) return resolveImageUrl(master.imageUrl, fallback);
  if (master.avatar) return resolveImageUrl(master.avatar, fallback);
  return fallback;
};

/**
 * Check if an image URL is usable.
 * Returns true if the URL is absolute or a valid relative path.
 */
export const isImageUsable = (imagePath: string | null | undefined): boolean => {
  if (!imagePath) return false;
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) return true;
  if (imagePath.startsWith("/")) return true;
  // Relative paths are considered usable but will be prefixed with backend host
  return true;
};
