"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { providerServiceService } from "@/services/service";
import { categoryService } from "@/services/category";
import { invitationService } from "@/services/invitation";
import { serviceMasterService } from "@/services/service-master";
import { userService } from "@/services/user";
import { Service } from "@/types/service";
import { Category } from "@/types/category";
import { Invitation } from "@/types/invitation";
import Link from "next/link";

const DELIVERY_OPTIONS = [
  { value: "studio", label: "studio" },
  { value: "branch", label: "delivery.branch" },
  { value: "home", label: "delivery.home" },
  { value: "hotel", label: "delivery.hotel" },
];

export const ProviderServicesPage = () => {
  const { t } = useTranslation();
  const { language } = useSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [staff, setStaff] = useState<Invitation[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    category_id: "",
    title: "",
    description: "",
    price: "",
    promotional_price: "",
    interval: "60",
    pricing_unit: "fixed",
    type: "offline_in",
    delivery_location: [] as string[],
    equipment: "",
    gender: "3",
    active: true,
    img: "",
  });

  useEffect(() => {
    loadServices();
    loadCategories();
    loadStaff();
  }, [language?.locale]);

  // Provider endpoints wrap the paginator in `data`, so items live at
  // res.data.data. Resource-collection endpoints return items at res.data.
  // Normalize both shapes to a plain array.
  function toArray(res: any): any[] {
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    return [];
  }

  async function loadStaff() {
    try {
      const res = await invitationService.listShopInvites({ perPage: 50 });
      const accepted = toArray(res).filter((inv: Invitation) => inv.status === "accepted");
      setStaff(accepted);
    } catch (e) {
      setStaff([]);
    }
  }

  async function loadCategories() {
    try {
      const res = await categoryService.getAll({
        lang: language?.locale,
        perPage: 100,
        type: "service",
      });
      setCategories(toArray(res));
    } catch (e) {
      setCategories([]);
    }
  }

  async function loadServices() {
    setLoading(true);
    try {
      const res = await providerServiceService.list({
        lang: language?.locale,
        perPage: 20,
      });
      setServices(toArray(res));
    } catch (e) {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
    setSelectedStaff([]);
    setForm({
      category_id: "",
      title: "",
      description: "",
      price: "",
      promotional_price: "",
      interval: "60",
      pricing_unit: "fixed",
      type: "offline_in",
      delivery_location: [],
      equipment: "",
      gender: "3",
      active: true,
      img: "",
    });
  }

  function openEdit(service: Service) {
    setEditing(service);
    setModalOpen(true);
    setSelectedStaff(service.service_masters?.map((sm: any) => sm.master_id) || []);
    setForm({
      category_id: String(service.category_id || ""),
      title: service.translation?.title || "",
      description: service.translation?.description || "",
      price: String(service.price || ""),
      promotional_price: String(service.promotional_price || ""),
      interval: String(service.interval || 60),
      pricing_unit: service.pricing_unit || "fixed",
      type: service.type || "offline_in",
      delivery_location: service.delivery_location || [],
      equipment: service.equipment || "",
      gender: String(service.gender || 3),
      active: service.active !== false,
      img: service.img || "",
    });
  }

  async function saveService() {
    try {
      let serviceId: number;
      if (editing) {
        await providerServiceService.update(editing.id, {
          ...form,
          price: parseFloat(form.price) || 0,
          promotional_price: form.promotional_price ? parseFloat(form.promotional_price) : null,
          interval: parseInt(form.interval) || 60,
          delivery_location: form.delivery_location,
        });
        serviceId = editing.id;
      } else {
        const res = await providerServiceService.create({
          ...form,
          price: parseFloat(form.price) || 0,
          promotional_price: form.promotional_price ? parseFloat(form.promotional_price) : null,
          interval: parseInt(form.interval) || 60,
          delivery_location: form.delivery_location,
        });
        serviceId = (res as any)?.data?.id || (res as any)?.id;
      }

      // Tag/untag staff to this service via service-masters
      if (serviceId && staff.length > 0) {
        const existingSMs = await serviceMasterService.list({ service_id: serviceId, perPage: 50 });
        const existingList = toArray(existingSMs);
        const existingMasterIds = existingList.map((sm: any) => sm.master_id);

        // Remove untagged staff
        for (const sm of existingList) {
          if (!selectedStaff.includes(sm.master_id)) {
            try {
              await serviceMasterService.delete(sm.id);
            } catch (e) {
              // ignore
            }
          }
        }

        // Add newly tagged staff
        const shopId = (await userService.profile())?.data?.shop?.id;
        if (shopId) {
          for (const masterId of selectedStaff) {
            if (!existingMasterIds.includes(masterId)) {
              try {
                await serviceMasterService.create({
                  service_id: serviceId,
                  master_id: masterId,
                  shop_id: shopId,
                  price: parseFloat(form.price) || 0,
                  interval: parseInt(form.interval) || 60,
                  active: true,
                  type: form.type,
                  gender: parseInt(form.gender) || 3,
                });
              } catch (e) {
                // ignore duplicates
              }
            }
          }
        }
      }

      setEditing(null);
      setModalOpen(false);
      setSelectedStaff([]);
      loadServices();
    } catch (e) {
      // Error handled by fetcher
    }
  }

  async function deleteService(id: number) {
    if (!window.confirm(t("confirm.delete"))) return;
    try {
      await providerServiceService.remove(id);
      loadServices();
    } catch (e) {
      // Error handled
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="animate-pulse rounded-full h-8 w-8 bg-gray-200 dark:bg-gray-700 mb-4" />
        <p className="text-sm text-text-muted">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="px-4 py-4 bg-surface border-b border-border-soft">
        <div className="flex items-center justify-between">
          <div>
            <button className="text-text-muted">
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
            </button>
            <h1 className="font-semibold text-text-heading">{t("my.services")}</h1>
          </div>
          <Button size="small" color="primary" className="px-3 py-2" onClick={openCreate}>
            {t("add.service")}
          </Button>
        </div>
      </header>

      <section className="px-4 py-4">
        {services.length === 0 ? (
          <div className="rounded-xl p-8 border border-dashed border-border-soft bg-surface/50 text-center">
            <p className="text-sm text-text-muted">{t("no.services.yet")}</p>
            <Button size="small" color="primary" className="mt-4" onClick={openCreate}>
              {t("add.first.service")}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((s) => (
              <div key={s.id} className="rounded-xl p-4 border border-border-soft bg-surface">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-text-heading">
                      {s.translation?.title || "Service"}
                    </h3>
                    <p className="text-xs text-text-muted">{s.translation?.description || ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-text-heading">
                      ₦{s.promotional_price ?? s.price}
                      {(() => {
                        const unit = s.pricing_unit;
                        if (unit === "hour") return "/hr";
                        if (unit === "day") return "/day";
                        if (unit === "trip") return "/trip";
                        return "";
                      })()}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded ${
                        s.active ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-600"
                      }`}
                    >
                      {s.active ? t("active") : t("inactive")}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-text-muted mb-3">
                  <span>
                    ⏱️ {s.interval} {t("minutes")}
                  </span>
                  <span>•</span>
                  <span>
                    {s.delivery_location?.map((d) => t(`delivery.${d}`)).join(", ") ||
                      t("delivery.studio")}
                  </span>
                  <span>•</span>
                  <span>{s.type === "offline_in" ? t("at.studio") : t("at.location")}</span>
                </div>
                {s.service_masters && s.service_masters.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {s.service_masters.map((sm: any) => {
                      const staffMember = staff.find((inv) => inv.user?.id === sm.master_id);
                      return (
                        <span
                          key={sm.id || sm.master_id}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                        >
                          {staffMember?.user?.firstname || `Staff #${sm.master_id}`}
                          {staffMember?.designation ? ` (${staffMember.designation.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())})` : ""}
                        </span>
                      );
                    })}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    size="small"
                    color="primary"
                    className="flex-1 h-9 px-3 text-xs font-semibold"
                    onClick={() => openEdit(s)}
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    size="small"
                    color="gray"
                    className="flex-1 h-9 px-3 text-xs font-semibold"
                    onClick={() => deleteService(s.id)}
                  >
                    {t("delete")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(false);
            }}
          />
          <div className="relative bg-white dark:bg-dark rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-semibold text-text-heading">
                {editing ? t("edit.service") : t("add.service")}
              </h2>
              <button
                className="text-text-muted"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(false);
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveService();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.translation?.title || `Category ${cat.id}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">
                  {t("service.title")}
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">
                  {t("service.description")}
                </label>
                <textarea
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-1">
                    {t("service.price")}
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-1">
                    {t("service.promo.price")}
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                    value={form.promotional_price}
                    onChange={(e) => setForm({ ...form, promotional_price: e.target.value })}
                  />
                </div>
              </div>
              {staff.length > 0 && (
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-text-muted mb-1">
                    Assign Staff
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {staff.map((inv) => {
                      const userId = inv.user?.id;
                      const isSelected = userId ? selectedStaff.includes(userId) : false;
                      return (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => {
                            if (!userId) return;
                            setSelectedStaff((prev) =>
                              isSelected ? prev.filter((id) => id !== userId) : [...prev, userId]
                            );
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${isSelected ? "bg-primary text-white border-primary" : "bg-surface text-text-body border-border-soft hover:border-primary"}`}
                        >
                          {inv.user?.firstname} {inv.user?.lastname}
                          {inv.designation ? ` (${inv.designation.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())})` : ""}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-text-muted mt-1">
                    Click to assign staff to this service
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">
                  {t("service.duration")}
                </label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  value={form.interval}
                  onChange={(e) => setForm({ ...form, interval: e.target.value })}
                >
                  <option value="30">30 {t("minutes")}</option>
                  <option value="45">45 {t("minutes")}</option>
                  <option value="60">60 {t("minutes")}</option>
                  <option value="90">90 {t("minutes")}</option>
                  <option value="120">120 {t("minutes")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">Price Unit</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  value={form.pricing_unit}
                  onChange={(e) => setForm({ ...form, pricing_unit: e.target.value })}
                >
                  <option value="fixed">Fixed price</option>
                  <option value="hour">Per hour</option>
                  <option value="day">Per day</option>
                  <option value="trip">Per trip</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">
                  {t("service.type")}
                </label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-border-soft bg-surface focus:outline-none focus:border-primary"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="offline_in">{t("service.at.studio")}</option>
                  <option value="offline_out">{t("service.at.location")}</option>
                  <option value="online">{t("service.online")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">
                  {t("service.delivery")}
                </label>
                <div className="flex gap-2">
                  {DELIVERY_OPTIONS.map((opt) => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.delivery_location.includes(opt.value)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setForm({
                            ...form,
                            delivery_location: checked
                              ? [...form.delivery_location, opt.value]
                              : form.delivery_location.filter((v) => v !== opt.value),
                          });
                        }}
                        className="rounded border-border-soft text-primary focus:ring-primary"
                      />
                      <span className="text-xs">{t(opt.label)}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  size="small"
                  color="gray"
                  className="flex-1 h-10 px-4 text-xs font-semibold"
                  onClick={() => {
                    setEditing(null);
                    setModalOpen(false);
                  }}
                >
                  {t("cancel")}
                </Button>
                <Button
                  size="small"
                  color="primary"
                  className="flex-1 h-10 px-4 text-xs font-semibold"
                  onClick={saveService}
                >
                  {editing ? t("save.changes") : t("create.service")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-[60] bg-white dark:bg-dark border-t border-gray-link px-4 pb-4 pt-2">
        <div className="flex justify-around items-center h-10">
          <Link href="/" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9" />
            </svg>
            <span>{t("home")}</span>
          </Link>
          <Link href="/provider/spa" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>{t("dashboard")}</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-0.5 text-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            >
              <circle cx="12" cy="5" r="2" />
              <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9" />
            </svg>
            <span>{t("profile")}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default ProviderServicesPage;
