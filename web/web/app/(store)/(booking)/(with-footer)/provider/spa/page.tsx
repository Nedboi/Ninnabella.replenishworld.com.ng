"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Legacy Spa Dashboard route.
 * Redirects to the Universal Shop Dashboard (/shop/dashboard).
 * Spa is a shop category, not a separate dashboard.
 */
export const SpaDashboard = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace("/shop/dashboard");
  }, [router]);

  return null;
};

export default SpaDashboard;
