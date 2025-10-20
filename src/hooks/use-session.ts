"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import apiClient from "@/lib/api/axios";
import { Session } from "@/types";

export function useSession() {
  const [session, setSession] = useState<Session | undefined>(undefined);

  useEffect(() => {
    apiClient
      .get("/auth/token")
      .then(() => setSession({ authorized: true }))
      .catch(() => setSession({ authorized: false }));
  }, []);

  return session;
}

export function useEnsureSession(loginUrl: string = "/login") {
  const router = useRouter();

  /* Fire a request to validate token on mount. Will trigger the interceptor
   * below if unauthorized. `useEnsureSession` hook can be placed early enough
   * in the tree, such that this validation request fires first before
   * rendering any user data. */
  useSession();

  useEffect(() => {
    const interceptor = apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        const status: number | undefined = error.response?.status;
        const requestUrl: string | undefined = error.config?.url;

        if (status === 401 && !requestUrl?.endsWith("/delete-account")) {
          router.push(loginUrl);
        }

        return Promise.reject(error);
      },
    );

    return () => {
      apiClient.interceptors.response.eject(interceptor);
    };
  }, [router, loginUrl]);
}
