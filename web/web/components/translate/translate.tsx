"use client";

import { useTranslation } from "react-i18next";

interface TranslateProps {
  value: string;
}

/** Humanize a raw i18n key like "about.company" → "About Company". */
const humanize = (key: string): string => {
  const last = key.split(".").pop() || key;
  return last
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const Translate = ({ value }: TranslateProps) => {
  const { t } = useTranslation();
  const translated = t(value);
  // If the key is missing, i18next returns the key itself — show a humanized fallback.
  const display = translated === value ? humanize(value) : translated;
  return <span suppressHydrationWarning>{display}</span>;
};
