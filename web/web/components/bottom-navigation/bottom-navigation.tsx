"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import Home5LineIcon from "remixicon-react/Home5LineIcon";
import Home5FillIcon from "remixicon-react/Home5FillIcon";
import SearchLineIcon from "remixicon-react/SearchLineIcon";
import SearchFillIcon from "remixicon-react/SearchFillIcon";
import CalendarLineIcon from "remixicon-react/CalendarLineIcon";
import CalendarFillIcon from "remixicon-react/CalendarFillIcon";
import HeartLineIcon from "remixicon-react/HeartLineIcon";
import HeartFillIcon from "remixicon-react/HeartFillIcon";

interface BottomNavProps {
  isHidden?: boolean;
  className?: string;
}

const ITEMS = [
  { href: "/", label: "Home", Line: Home5LineIcon, Fill: Home5FillIcon, exact: true },
  { href: "/search", label: "Search", Line: SearchLineIcon, Fill: SearchFillIcon },
  { href: "/bookings", label: "Bookings", Line: CalendarLineIcon, Fill: CalendarFillIcon },
  { href: "/liked-shops", label: "Favorites", Line: HeartLineIcon, Fill: HeartFillIcon },
];

export const BottomNavigation = ({ isHidden = false, className }: BottomNavProps) => {
  const pathname = usePathname();

  return (
    <nav
      className={clsx(
        "fixed bottom-0 left-0 right-0 z-[60] border-t border-gray-100 bg-white shadow-[0_-2px_12px_rgba(21,19,46,0.06)]",
        isHidden && "hidden",
        className
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-stretch justify-around px-2 pt-2 pb-2">
        {ITEMS.map(({ href, label, Line, Fill, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          const Icon = active ? Fill : Line;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex min-w-[56px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-primary" : "text-brand-ink/70 hover:text-brand-ink"
              )}
            >
              <Icon size={22} />
              <span className="leading-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;
