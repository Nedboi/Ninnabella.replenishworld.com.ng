"use client";

import { useEffect, useRef } from "react";
import { setCookie } from "cookies-next";
import { userActionOutsideOfComponent } from "@/global-store/user";
import { BASE_URL } from "@/config/global";

declare global {
  interface Window {
    google?: any;
  }
}

export const GoogleSignInButton = () => {
  const initialized = useRef(false);

  const handleCredential = async (response: any) => {
    try {
      const res = await fetch(`${BASE_URL}v1/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_token: response.credential }),
      });
      const data = await res.json();
      const payload = data?.data || data;
      if (payload?.access_token) {
        setCookie("token", payload.access_token, { maxAge: 60 * 60 * 24 * 30 });
        userActionOutsideOfComponent({ user: payload.user });
        const dashboardByProvider: Record<string, string> = {
          spa_owner: "/shop/dashboard",
          spa_masseuse: "/provider/masseuse",
          independent_masseuse: "/provider/masseuse",
          taxi_driver: "/provider/taxi",
          agent: "/provider/agent",
        };
        const providerType = payload?.user?.provider_type || "customer";
        window.location.href = dashboardByProvider[providerType] || "/";
      } else {
        // eslint-disable-next-line no-alert
        alert(data?.message || "Google sign-in failed. Please try again.");
      }
    } catch (e) {
      // eslint-disable-next-line no-alert
      alert("Google sign-in failed. Please try again.");
    }
  };

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const init = () => {
      if (!window.google?.accounts?.id || initialized.current) return;
      initialized.current = true;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredential,
      });
    };

    if (window.google?.accounts?.id) {
      init();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = init;
      document.body.appendChild(script);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-gray-inputBorder bg-white px-4 py-3 text-sm font-medium text-brand-ink transition hover:bg-surface-muted"
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59A14.4 14.4 0 0 1 9.5 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      Continue with Google
    </button>
  );
};

export default GoogleSignInButton;
