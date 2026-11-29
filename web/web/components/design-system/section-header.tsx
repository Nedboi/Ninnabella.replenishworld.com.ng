"use client";

import Link from "next/link";
import { Translate } from "@/components/translate";
import React from "react";

interface SectionHeaderProps {
  title: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  viewAllHref?: string;
  viewAllLabel?: string | React.ReactNode;
}

export const SectionHeader = ({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel,
}: SectionHeaderProps) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-head-md font-semibold text-text-heading tracking-tight">{title}</h2>
        {subtitle && <p className="text-body-sm text-text-muted">{subtitle}</p>}
      </div>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="flex items-center gap-1.5 text-body-sm font-medium text-primary hover:underline underline-offset-4"
        >
          {viewAllLabel || <Translate value="view.all" />}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-0.5"
          >
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
          </svg>
        </Link>
      )}
    </div>
  );
};
