"use client";

import { useEffect } from "react";
import useUserStore from "@/global-store/user";
import { useRouter } from "next/navigation";

export const AuthRedirect = () => {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    if (user?.provider_type) {
      const providerRoutes: Record<string, string> = {
        spa_owner: "/shop/dashboard",
        spa_masseuse: "/provider/masseuse",
        independent_masseuse: "/provider/masseuse",
        taxi_driver: "/provider/taxi",
        agent: "/provider/agent",
      };
      const route = providerRoutes[user.provider_type];
      if (route && typeof window !== "undefined") {
        router.replace(route);
      }
    }
  }, [user, router]);

  return null;
};

export default AuthRedirect;
