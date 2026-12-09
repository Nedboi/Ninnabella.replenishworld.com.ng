"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { shopService } from "@/services/shop";
import { userService } from "@/services/user";
import useUserStore from "@/global-store/user";
import { Button } from "@/components/button";
import Link from "next/link";
import Image from "next/image";
import { error, success } from "@/components/alert";
import { useUploadImage } from "@/hook/use-upload-image";
import { BASE_URL } from "@/config/global";
import { ImageTypes } from "@/types/global";

export default function ShopSettingsPage() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const loadShop = useCallback(async () => {
    try {
      setLoading(true);
      const profile = await userService.profile();
      const shopData = profile?.data?.shop;
      if (shopData) {
        setShop(shopData);
        setTitle(shopData.translation?.title || "");
        setDescription(shopData.translation?.description || "");
        setAddress(shopData.translation?.address || "");
        setPhone(shopData.phone || "");
        setLogoPreview(shopData.logo_img || null);
        setBannerPreview(shopData.background_img || null);
      }
    } catch (err: any) {
      error(err.message || "Failed to load shop");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShop();
  }, [loadShop]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;
    setSaving(true);
    try {
      // Upload logo if changed
      let logoUrl = shop.logo_img;
      if (logoFile) {
        const formData = new FormData();
        formData.append("image", logoFile);
        formData.append("type", "shops/logo");
        const uploadRes = await fetch(`${BASE_URL}v1/dashboard/galleries`, {
          method: "POST",
          headers: { Authorization: (document.cookie.match(/token=([^;]+)/)?.[1] || "") },
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadData?.data?.title) {
          logoUrl = uploadData.data.title;
        }
      }

      // Upload banner if changed
      let bannerUrl = shop.background_img;
      if (bannerFile) {
        const formData = new FormData();
        formData.append("image", bannerFile);
        formData.append("type", "shops/background");
        const uploadRes = await fetch(`${BASE_URL}v1/dashboard/galleries`, {
          method: "POST",
          headers: { Authorization: (document.cookie.match(/token=([^;]+)/)?.[1] || "") },
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadData?.data?.title) {
          bannerUrl = uploadData.data.title;
        }
      }

      await shopService.update({
        phone,
        title: { en: title },
        description: { en: description },
        address: { en: address },
        logo_img: logoUrl,
        background_img: bannerUrl,
      });

      success("Shop profile updated");
      await loadShop();
    } catch (err: any) {
      error(err.message || "Failed to update shop profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse rounded-full h-8 w-8 bg-surface-muted" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-text-muted">No shop found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/shop/dashboard" className="text-text-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">Shop Settings</h1>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Banner Image */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft">
            <h3 className="text-lg font-semibold mb-4">Banner Image</h3>
            <div className="relative w-full h-40 rounded-xl overflow-hidden bg-surface-muted mb-4">
              {bannerPreview ? (
                <Image src={bannerPreview} alt="Banner" fill className="object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-text-muted">No banner</div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleBannerChange}
              className="block w-full text-sm text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover"
            />
          </div>

          {/* Logo Image */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft">
            <h3 className="text-lg font-semibold mb-4">Logo</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden bg-surface-muted">
                {logoPreview ? (
                  <Image src={logoPreview} alt="Logo" fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-text-muted text-xs">No logo</div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="block w-full text-sm text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover"
              />
            </div>
          </div>

          {/* Shop Details */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft space-y-4">
            <h3 className="text-lg font-semibold mb-4">Shop Details</h3>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Shop Name</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <Button type="submit" loading={saving} className="w-full py-3">
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}
