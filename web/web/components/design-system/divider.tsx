"use client";

import clsx from "clsx";

interface DividerProps {
  label?: string;
  className?: string;
}

export const Divider = ({ label, className }: DividerProps) => {
  return (
    <div className={clsx("relative flex items-center my-12", className)}>
      <div className="w-full flex items-center">
        <span className="h-[1px] w-full bg-border-soft" />
      </div>
      {label && (
        <span className="mx-4 px-3 text-caption font-medium text-text-muted bg-surface">
          {label}
        </span>
      )}
    </div>
  );
};
