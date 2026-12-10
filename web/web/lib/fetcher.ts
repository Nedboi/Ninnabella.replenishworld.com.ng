import { BASE_URL } from "@/config/global";
import { deleteCookie, getCookie } from "cookies-next";
import { ErrorResponse } from "@/types/global";
import NetworkError from "@/utils/network-error";
import { notFound, redirect } from "next/navigation";

import { userActionOutsideOfComponent } from "@/global-store/user";

interface CustomRequestInit extends RequestInit {
  redirectOnError?: boolean;
}

const getToken = (): string | undefined => {
  const token = getCookie("token") as string | undefined;
  if (!token) return undefined;
  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
};

const fetcher = async <T>(input: string | string[], init?: CustomRequestInit): Promise<T> => {
  const url = `${BASE_URL}${Array.isArray(input) ? input[0] : input}`;
  const token = getToken();
  const headers: Record<string, string> = {
    ...(token ? { Authorization: token } : {}),
    ...((init?.headers as Record<string, string>) || {}),
  };
  const res = await fetch(url, {
    ...init,
    headers,
  });
  if (!res.ok) {
    let errorResponse: ErrorResponse;
    try {
      errorResponse = (await res.json()) as ErrorResponse;
    } catch {
      // Non-JSON error body (e.g. proxy/host error page) — synthesize a response.
      errorResponse = { message: res.statusText } as ErrorResponse;
    }
    // eslint-disable-next-line no-console
    console.error("[NinnaBella API] " + res.status + " " + url, errorResponse);
    // eslint-disable-next-line
    let errorMessage = errorResponse.message;
    if (errorResponse?.params) {
      // eslint-disable-next-line prefer-destructuring
      errorMessage = Object.values(errorResponse.params)?.[0]?.[0];
    }
    if (res.status === 401) {
      const hadToken = !!getCookie("token");
      userActionOutsideOfComponent({ user: null });
      deleteCookie("token");
      // Only redirect to login when a token actually existed (expired/invalid).
      // For anonymous requests (no token) we must NOT redirect, otherwise public
      // pages that run an authed query would enter an infinite reload loop.
      if (hadToken) {
        return redirect("/login");
      }
      throw new NetworkError(errorMessage, res.status, errorResponse?.params);
    }
    if (init?.redirectOnError && res.status === 404) {
      return notFound();
    }
    throw new NetworkError(errorMessage, res.status, errorResponse?.params);
  }
  return res.json();
};

export default fetcher;

export const IMAGE_BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://backend.replenishworld.com.ng/api/"
).replace(/\/api\/$/, "");

interface MutationRequestInit extends Omit<RequestInit, "body" | "method"> {
  body: unknown;
}

fetcher.post = async <T>(input: string, init?: MutationRequestInit): Promise<T> =>
  fetcher(input, {
    ...init,
    method: "POST",
    body: JSON.stringify(init?.body),
    headers: { "Content-Type": "application/json" },
  });

fetcher.put = async <T>(input: string, init?: MutationRequestInit): Promise<T> =>
  fetcher(input, {
    ...init,
    method: "PUT",
    body: JSON.stringify(init?.body),
    headers: { "Content-Type": "application/json" },
  });

fetcher.delete = async <T>(input: string, init?: MutationRequestInit): Promise<T> =>
  fetcher(input, {
    ...init,
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(init?.body),
  });
