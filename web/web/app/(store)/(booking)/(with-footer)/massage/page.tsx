"use client";

import { useEffect, useState } from "react";
import { Translate } from "@/components/translate";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/hook/use-settings";
import { serviceService } from "@/services/service";
import Image from "next/image";
import Link from "next/link";
import { MassageType } from "@/types/service";

const MASSAGE_IMAGES: Record<string, string> = {
  "swedish-massage": "/img/massage/swedish.jpg",
  "deep-tissue-massage": "/img/massage/deep-tissue.jpg",
  "hot-stone-massage": "/img/massage/hot-stone.jpg",
  aromatherapy: "/img/massage/aromatherapy.jpg",
  "thai-massage": "/img/massage/thai.jpg",
  "sports-massage": "/img/massage/sports.jpg",
  reflexology: "/img/massage/reflexology.jpg",
  "pregnancy-massage": "/img/massage/pregnancy.jpg",
  "couples-massage": "/img/massage/couples.jpg",
  "full-body-massage": "/img/massage/full-body.jpg",
  "back-neck-shoulder-massage": "/img/massage/back-neck-shoulder.jpg",
  "foot-massage": "/img/massage/foot.jpg",
};

const MASSAGE_DESCRIPTIONS: Record<string, string> = {
  "swedish-massage":
    "Gentle, relaxing massage using long strokes and kneading to improve circulation and ease tension.",
  "deep-tissue-massage":
    "Firm pressure targeting deeper muscle layers to relieve chronic pain and muscle tension.",
  "hot-stone-massage":
    "Heated stones placed on key points of the body to melt away stress and promote deep relaxation.",
  aromatherapy:
    "Essential oils combined with massage techniques to enhance physical and emotional well-being.",
  "thai-massage":
    "Traditional Thai massage using stretching and acupressure to improve flexibility and energy flow.",
  "sports-massage":
    "Targeted massage for athletes and active individuals to prevent and treat sports injuries.",
  reflexology:
    "Pressure applied to specific reflex points on feet, hands, and ears to stimulate healing responses.",
  "pregnancy-massage":
    "Gentle, specialized massage designed for expectant mothers to relieve pregnancy discomfort.",
  "couples-massage":
    "Side-by-side massage experience for two people in a private room, perfect for partners.",
  "full-body-massage":
    "Comprehensive massage covering the entire body from head to toe for complete relaxation.",
  "back-neck-shoulder-massage":
    "Focused massage on the upper body to relieve tension in the back, neck, and shoulders.",
  "foot-massage":
    "Therapeutic foot massage targeting pressure points to relieve tired feet and improve circulation.",
};

export const MassageCatalogue = () => {
  const { t } = useTranslation();
  const [massageTypes, setMassageTypes] = useState<MassageType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    serviceService
      .massageTypes()
      .then((res) => {
        setMassageTypes(res?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
        <h1 className="font-semibold text-text-heading">{t("massage.types")}</h1>
      </header>

      <section className="px-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          {massageTypes.map((type) => {
            const slug = type.slug || "";
            const translation = type.translation;
            const title = translation?.title || slug;
            const description = MASSAGE_DESCRIPTIONS[slug] || t("massage.description");
            const image = MASSAGE_IMAGES[slug] || "/img/massage/default.jpg";

            return (
              <Link
                key={type.id}
                href={`/massage/services?category_id=${type.id}`}
                className="group relative"
              >
                <div className="aspect-video rounded-2xl overflow-hidden border border-border-soft bg-surface">
                  <Image
                    src={image}
                    alt={title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-300 flex items-end p-4">
                    <span className="text-white font-semibold text-sm">{title}</span>
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-sm font-semibold text-text-heading">{title}</h3>
                  <p className="text-xs text-text-muted line-clamp-2">{description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-primary">{t("book.now")}</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-primary"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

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
          <Link href="/massage" className="flex flex-col items-center gap-0.5 text-xs text-primary">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12.01" y2="12" />
              <polyline points="12 4 12 10 16 10" />
            </svg>
            <span>{t("massage.types")}</span>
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

export default MassageCatalogue;
