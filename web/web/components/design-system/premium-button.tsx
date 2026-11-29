"use client";

import React, { forwardRef, Ref } from "react";
import clsx from "clsx";

type PremiumButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "black";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
};

const variants = {
  primary: "bg-warm-800 text-white hover:bg-warm-900 active:bg-warm-900",
  secondary:
    "bg-warm-100 text-warm-800 hover:bg-warm-200 active:bg-warm-200 border border-warm-200",
  outline:
    "border border-warm-800 text-warm-800 hover:bg-warm-800 hover:text-white active:bg-warm-900",
  ghost: "text-warm-800 hover:bg-warm-50 active:bg-warm-100",
  black: "bg-black text-white hover:bg-gray-900 active:bg-gray-900",
};

const sizes = {
  sm: "text-xs font-medium py-2 px-4",
  md: "text-sm font-semibold py-3 px-6",
  lg: "text-base font-semibold py-4 px-8",
};

export const PremiumButton = forwardRef<HTMLButtonElement, PremiumButtonProps>(
  ({ variant = "primary", size = "md", fullWidth, loading, disabled, className, children, leftIcon, rightIcon, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-warm-200 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        disabled={disabled}
        {...props}
      >
        {loading && <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />}
        {leftIcon}
        {children}
        {rightIcon}
      </button>
    );
  }
);

PremiumButton.displayName = "PremiumButton";
