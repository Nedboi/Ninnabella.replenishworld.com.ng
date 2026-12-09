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
import { BASE_URL } from "@/config/global";
import { getCookie } from "cookies-next";

const getToken = (): string | undefined => {
  const token = getCookie("token") as string | undefined;
  if (!token) return undefined;
  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
};

export default function ShopSettingsPage() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Basic info
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // Pricing & tax
  const [tax, setTax] = useState("");
  const [percentage, setPercentage] = useState("");
  const [minAmount, setMinAmount] = useState("");

  // Status
  const [isOpen, setIsOpen] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  // Delivery time
  const [deliveryFrom, setDeliveryFrom] = useState("09:00");
  const [deliveryTo, setDeliveryTo] = useState("18:00");
  const [deliveryType, setDeliveryType] = useState("hour");

  // Images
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
        setTax(String(shopData.tax ?? ""));
        setPercentage(String(shopData.percentage ?? ""));
        setMinAmount(String(shopData.min_amount ?? ""));
        setIsOpen(shopData.open !== false);
        setIsVisible(shopData.visibility !== false);
        setLogoPreview(shopData.logo_img || null);
        setBannerPreview(shopData.background_img || null);
        if (shopData.delivery_time) {
          setDeliveryFrom(shopData.delivery_time.from || "09:00");
          setDeliveryTo(shopData.delivery_time.to || "18:00");
          setDeliveryType(shopData.delivery_time.type || "hour");
        }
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

  const uploadFile = async (file: File, type: string): Promise<string | null> => {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("type", type);
    const uploadRes = await fetch(`${BASE_URL}v1/dashboard/galleries`, {
      method: "POST",
      headers: {
        ...(getToken() ? { Authorization: getToken()! } : {}),
      },
      body: formData,
    });
    const uploadData = await uploadRes.json();
    return uploadData?.data?.title || null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;
    setSaving(true);
    try {
      let logoUrl = shop.logo_img;
      if (logoFile) {
        const url = await uploadFile(logoFile, "shops/logo");
        if (url) logoUrl = url;
      }

      let bannerUrl = shop.background_img;
      if (bannerFile) {
        const url = await uploadFile(bannerFile, "shops/background");
        if (url) bannerUrl = url;
      }

      await shopService.update({
        phone,
        title: { en: title },
        description: { en: description },
        address: { en: address },
        logo_img: logoUrl,
        background_img: bannerUrl,
        tax: tax ? parseFloat(tax) : undefined,
        percentage: percentage ? parseFloat(percentage) : undefined,
        min_amount: minAmount ? parseFloat(minAmount) : undefined,
        open: isOpen,
        visibility: isVisible,
        delivery_time: {
          from: deliveryFrom,
          to: deliveryTo,
          type: deliveryType,
        },
      });

      success("Shop settings updated successfully");
      await loadShop();
    } catch (err: any) {
      error(err.message || "Failed to update shop settings");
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

          {/* Pricing & Tax */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft space-y-4">
            <h3 className="text-lg font-semibold mb-4">Pricing & Tax</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Commission (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Minimum Order Amount</label>
              <input
                type="number"
                step="0.01"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Status & Visibility */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft space-y-4">
            <h3 className="text-lg font-semibold mb-4">Status & Visibility</h3>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text-body">Shop Open</span>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isOpen ? "bg-primary" : "bg-gray-300"}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isOpen ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text-body">Shop Visible</span>
              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isVisible ? "bg-primary" : "bg-gray-300"}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isVisible ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>
          </div>

          {/* Delivery Time */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft space-y-4">
            <h3 className="text-lg font-semibold mb-4">Delivery / Working Hours</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">From</label>
                <input
                  type="time"
                  value={deliveryFrom}
                  onChange={(e) => setDeliveryFrom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">To</label>
                <input
                  type="time"
                  value={deliveryTo}
                  onChange={(e) => setDeliveryTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Delivery Type</label>
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-soft bg-surface focus:outline-none focus:border-primary"
              >
                <option value="hour">Hourly</option>
                <option value="day">Daily</option>
                <option value="trip">Per Trip</option>
              </select>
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
